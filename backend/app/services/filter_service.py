"""
Filter & Ranking Service
--------------------------
Applies Lipinski's Rule of Five and heuristic ADMET scoring.
Ranking is algorithmic — LLM only explains results, not decides them.

Lipinski's Rule of Five:
  - MW <= 500 Da
  - LogP <= 5
  - HBD <= 5
  - HBA <= 10
"""

from typing import List, Dict, Tuple


def apply_lipinski(compound: Dict) -> bool:
    """Returns True if compound passes Lipinski's Rule of Five."""
    return (
        compound["mw"] <= 500
        and compound["logp"] <= 5
        and compound["hbd"] <= 5
        and compound["hba"] <= 10
    )


def calculate_admet_score(compound: Dict) -> float:
    """
    Heuristic ADMET score (0.0 = poor, 1.0 = excellent).
    Based on known physicochemical correlates for oral bioavailability.

    TODO: Replace with real ADMET predictor (e.g. ADMETlab, SwissADME API).
    """
    score = 1.0

    # Penalize high molecular weight
    if compound["mw"] > 400:
        score -= 0.1
    if compound["mw"] > 450:
        score -= 0.1

    # Penalize high LogP (poor solubility, toxicity risk)
    if compound["logp"] > 3:
        score -= 0.1
    if compound["logp"] > 4.5:
        score -= 0.15

    # Penalize high TPSA (poor permeability)
    if compound["tpsa"] > 90:
        score -= 0.1
    if compound["tpsa"] > 110:
        score -= 0.1

    # Reward low HBD (better membrane permeability)
    if compound["hbd"] <= 1:
        score += 0.05

    return round(max(0.0, min(1.0, score)), 2)


def rank_compounds(compounds: List[Dict]) -> Tuple[List[Dict], List[Dict]]:
    """
    Filters and ranks compounds by ADMET score.
    Returns (passed_compounds, failed_compounds).
    """
    passed = []
    failed = []

    for compound in compounds:
        lipinski_pass = apply_lipinski(compound)
        admet_score = calculate_admet_score(compound)

        entry = {**compound, "lipinski_pass": lipinski_pass, "admet_score": admet_score}

        if lipinski_pass:
            passed.append(entry)
        else:
            failed.append(entry)

    # Sort by ADMET score descending
    passed.sort(key=lambda x: x["admet_score"], reverse=True)

    # Assign ranks
    for i, compound in enumerate(passed):
        compound["rank"] = i + 1

    return passed, failed
