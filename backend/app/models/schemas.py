from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid


class AnalyzeRequest(BaseModel):
    target: str = Field(..., description="Target name, protein or compound (e.g. EGFR, BRCA1, aspirin)")
    session_id: Optional[str] = Field(default=None, description="Existing session ID to continue")


class Compound(BaseModel):
    chembl_id: str
    name: str
    molecular_weight: float
    logp: float
    hbd: int
    hba: int
    tpsa: float
    lipinski_pass: bool
    admet_score: float
    rank: int
    # Enriched metadata
    molecule_type: Optional[str] = None
    qed_score: Optional[float] = None       # Drug-likeness score 0-1
    max_phase: Optional[int] = None         # Clinical trial phase
    smiles: Optional[str] = None
    assay_description: Optional[str] = None
    bioactivity_type: Optional[str] = None  # IC50, Ki, Kd, etc.
    bioactivity_value: Optional[str] = None
    bioactivity_units: Optional[str] = None
    journal: Optional[str] = None
    publication_year: Optional[int] = None


class PipelineStep(BaseModel):
    step: str
    status: str  # "completed" | "failed" | "skipped"
    details: Optional[str] = None


class PipelineMetadata(BaseModel):
    model_config = {"protected_namespaces": ()}
    pipeline_version: str = "0.1.0"
    model: str = "llama-3.3-70b-versatile"
    model_provider: str = "Groq"
    data_source: str
    target_chembl_id: Optional[str] = None
    execution_time: float
    filters_applied: List[str] = ["Lipinski Rule of Five", "Heuristic ADMET"]
    ranking_method: str = "Heuristic ADMET Score (algorithmic)"


class AnalyzeResponse(BaseModel):
    session_id: str
    target: str
    timestamp: str
    metadata: PipelineMetadata
    execution_log: List[PipelineStep]
    candidates_retrieved: int
    candidates_passed_filters: int
    top_candidates: List[Compound]
    ai_summary: str
    report: str
    limitations: str


class SessionHistory(BaseModel):
    session_id: str
    created_at: str
    target: str
    previous_queries: List[str] = []
    generated_reports: List[str] = []
