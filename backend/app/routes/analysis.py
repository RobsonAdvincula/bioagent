import uuid
import time
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from app.models.schemas import AnalyzeRequest, AnalyzeResponse, Compound, PipelineStep, PipelineMetadata
from app.services import chembl_service, filter_service, groq_service, report_service
from app.db import supabase_client

router = APIRouter()


@router.get("/sessions")
async def get_sessions():
    sessions = supabase_client.list_sessions()
    return {"sessions": sessions}


@router.get("/analyses")
async def get_analyses():
    analyses = supabase_client.list_analyses()
    return {"analyses": analyses}


@router.get("/analyses/{analysis_id}")
async def get_analysis(analysis_id: str):
    analysis = supabase_client.get_analysis(analysis_id)
    if not analysis:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest):
    pipeline_log = []
    session_id = request.session_id or str(uuid.uuid4())
    start_time = time.time()

    # --- STEP 1: Session ---
    try:
        existing = supabase_client.get_session(session_id)
        if not existing:
            supabase_client.create_session(session_id, request.target)
        pipeline_log.append(PipelineStep(step="Session initialized", status="completed", details=session_id))
    except Exception as e:
        pipeline_log.append(PipelineStep(step="Session initialized", status="failed", details=str(e)))

    # --- STEP 2: ChEMBL Query ---
    try:
        chembl_result = chembl_service.query_chembl(request.target)
        raw_compounds = chembl_result["compounds"]
        source = chembl_result.get("source", "ChEMBL")
        target_chembl_id = chembl_result.get("target_chembl_id", "")
        pipeline_log.append(PipelineStep(
            step="ChEMBL queried",
            status="completed",
            details=f"{len(raw_compounds)} candidates retrieved — {source}" + (f" ({target_chembl_id})" if target_chembl_id else "")
        ))
    except Exception as e:
        pipeline_log.append(PipelineStep(step="ChEMBL queried", status="failed", details=str(e)))
        raise HTTPException(status_code=500, detail=f"ChEMBL query failed: {e}")

    # --- STEP 3: Lipinski Filter + ADMET Scoring ---
    try:
        passed, failed = filter_service.rank_compounds(raw_compounds)
        pipeline_log.append(PipelineStep(
            step="Lipinski filter applied",
            status="completed",
            details=f"{len(passed)} passed, {len(failed)} excluded"
        ))
        pipeline_log.append(PipelineStep(
            step="Heuristic ADMET scoring completed",
            status="completed",
            details=f"Ranked {len(passed)} compounds by ADMET score"
        ))
    except Exception as e:
        pipeline_log.append(PipelineStep(step="Lipinski filter applied", status="failed", details=str(e)))
        raise HTTPException(status_code=500, detail=f"Filtering failed: {e}")

    # --- STEP 4: Top candidates ---
    top_5 = passed[:5]
    top_candidates = [
        Compound(
            chembl_id=c["chembl_id"],
            name=c["name"],
            molecular_weight=c["mw"],
            logp=c["logp"],
            hbd=c["hbd"],
            hba=c["hba"],
            tpsa=c["tpsa"],
            lipinski_pass=c["lipinski_pass"],
            admet_score=c["admet_score"],
            rank=c["rank"],
            molecule_type=c.get("molecule_type"),
            qed_score=c.get("qed_score"),
            max_phase=c.get("max_phase"),
            smiles=c.get("smiles"),
            assay_description=c.get("assay_description"),
            bioactivity_type=c.get("bioactivity_type"),
            bioactivity_value=c.get("bioactivity_value"),
            bioactivity_units=c.get("bioactivity_units"),
            journal=c.get("journal"),
            publication_year=c.get("publication_year"),
        )
        for c in top_5
    ]

    # --- STEP 5: AI Summary (Groq) ---
    try:
        ai_summary = groq_service.generate_summary(request.target, top_5)
        pipeline_log.append(PipelineStep(
            step="AI-assisted summary generated",
            status="completed",
            details="Groq LLaMA3-70B — interpretation only"
        ))
    except Exception as e:
        ai_summary = "AI summary unavailable. Please review candidates manually."
        pipeline_log.append(PipelineStep(step="AI-assisted summary generated", status="failed", details=str(e)))

    # --- STEP 6: Report ---
    report = report_service.build_report(
        target=request.target,
        session_id=session_id,
        pipeline_log=[s.model_dump() for s in pipeline_log],
        candidates_retrieved=len(raw_compounds),
        candidates_passed=len(passed),
        top_candidates=top_5,
        ai_summary=ai_summary,
        confidence="low",
    )
    pipeline_log.append(PipelineStep(step="Report generated", status="completed", details="Markdown format"))

    # --- STEP 7: Save to Supabase ---
    elapsed = round(time.time() - start_time, 1)
    chembl_source = chembl_result.get("source", "ChEMBL")
    try:
        supabase_client.update_session(session_id, request.target, report)
        supabase_client.save_analysis(
            session_id=session_id,
            target=request.target,
            pipeline_log=[s.model_dump() for s in pipeline_log],
            candidates_retrieved=len(raw_compounds),
            candidates_passed=len(passed),
            top_candidates=[c.model_dump() for c in top_candidates],
            ai_summary=ai_summary,
            report=report,
            elapsed_seconds=elapsed,
            source=chembl_source,
        )
        pipeline_log.append(PipelineStep(step="Analysis saved to Supabase", status="completed"))
    except Exception as e:
        pipeline_log.append(PipelineStep(step="Analysis saved to Supabase", status="failed", details=str(e)))

    return AnalyzeResponse(
        session_id=session_id,
        target=request.target,
        timestamp=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        metadata=PipelineMetadata(
            data_source=chembl_result.get("source", "ChEMBL"),
            target_chembl_id=chembl_result.get("target_chembl_id"),
            execution_time=elapsed,
        ),
        execution_log=pipeline_log,
        candidates_retrieved=len(raw_compounds),
        candidates_passed_filters=len(passed),
        top_candidates=top_candidates,
        ai_summary=ai_summary,
        report=report,
        limitations=(
            "This analysis is computational only. "
            "ADMET scores are heuristic estimates, not predictions from validated models. "
            "All results require experimental validation."
        ),
    )
