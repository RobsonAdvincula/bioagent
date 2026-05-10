"""
ChEMBL Service
--------------
Queries the public ChEMBL REST API (no API key required).
API docs: https://www.ebi.ac.uk/chembl/api/data/
"""

import requests
from typing import Dict, List, Optional

CHEMBL_BASE = "https://www.ebi.ac.uk/chembl/api/data"
TIMEOUT = 10


def _search_target(query: str) -> Optional[str]:
    """Search ChEMBL for a target and return its chembl_id."""
    try:
        res = requests.get(
            f"{CHEMBL_BASE}/target/search",
            params={"q": query, "format": "json", "limit": 1},
            timeout=TIMEOUT,
        )
        res.raise_for_status()
        targets = res.json().get("targets", [])
        if targets:
            return targets[0]["target_chembl_id"]
    except Exception as e:
        print(f"[ChEMBL] Target search failed: {e}")
    return None


def _get_activities(target_chembl_id: str, limit: int = 30) -> List[Dict]:
    """Fetch bioactivities for a given target."""
    try:
        res = requests.get(
            f"{CHEMBL_BASE}/activity",
            params={
                "target_chembl_id": target_chembl_id,
                "format": "json",
                "limit": limit,
                "assay_type": "B",  # Binding assays
            },
            timeout=TIMEOUT,
        )
        res.raise_for_status()
        return res.json().get("activities", [])
    except Exception as e:
        print(f"[ChEMBL] Activity fetch failed: {e}")
    return []


def _get_compound_properties(molecule_chembl_id: str) -> Optional[Dict]:
    """Fetch physicochemical properties and metadata for a compound."""
    try:
        res = requests.get(
            f"{CHEMBL_BASE}/molecule/{molecule_chembl_id}",
            params={"format": "json"},
            timeout=TIMEOUT,
        )
        res.raise_for_status()
        data = res.json()
        props = data.get("molecule_properties") or {}
        struct = data.get("molecule_structures") or {}

        # Name resolution
        name = data.get("pref_name")
        if not name:
            synonyms = data.get("molecule_synonyms") or []
            if synonyms:
                name = synonyms[0].get("molecule_synonym", molecule_chembl_id)
            else:
                name = molecule_chembl_id

        # Max phase — clinical development stage
        max_phase = data.get("max_phase")
        if max_phase is not None:
            try:
                max_phase = int(max_phase)
            except (ValueError, TypeError):
                max_phase = None

        # Use formula as display name if no proper name exists
        formula = props.get("full_molformula", "")
        if name == molecule_chembl_id and formula:
            display_name = f"{molecule_chembl_id} ({formula})"
        else:
            display_name = name

        return {
            "chembl_id": molecule_chembl_id,
            "name": display_name,
            "mw": float(props.get("mw_freebase") or 0),
            "logp": float(props.get("alogp") or 0),
            "hbd": int(props.get("hbd") or 0),
            "hba": int(props.get("hba") or 0),
            "tpsa": float(props.get("psa") or 0),
            "molecule_type": data.get("molecule_type"),
            "qed_score": float(props.get("qed_weighted") or 0) or None,
            "max_phase": max_phase,
            "smiles": struct.get("canonical_smiles"),
        }
    except Exception:
        return None


def _get_bioactivity(molecule_chembl_id: str, target_chembl_id: str) -> Optional[Dict]:
    """Fetch best bioactivity record for a compound against the target."""
    try:
        res = requests.get(
            f"{CHEMBL_BASE}/activity",
            params={
                "molecule_chembl_id": molecule_chembl_id,
                "target_chembl_id": target_chembl_id,
                "format": "json",
                "standard_flag": 1,
                "limit": 1,
            },
            timeout=TIMEOUT,
        )
        res.raise_for_status()
        activities = res.json().get("activities", [])
        if activities:
            act = activities[0]
            return {
                "assay_description": act.get("assay_description"),
                "bioactivity_type": act.get("standard_type"),
                "bioactivity_value": act.get("standard_value"),
                "bioactivity_units": act.get("standard_units"),
                "journal": act.get("document_journal"),
                "publication_year": act.get("document_year"),
            }
    except Exception:
        pass
    return None


def query_chembl(target: str) -> Dict:
    """
    Full ChEMBL pipeline:
    1. Search target by name
    2. Fetch bioactivities
    3. Retrieve compound properties
    Returns compounds in the same format as the mock service.
    """
    source = "ChEMBL REST API (real)"

    # Step 1: Find target
    target_id = _search_target(target)
    if not target_id:
        print(f"[ChEMBL] Target '{target}' not found — falling back to mock")
        return _fallback(target)

    # Step 2: Get activities
    activities = _get_activities(target_id, limit=30)
    if not activities:
        print(f"[ChEMBL] No activities found for {target_id} — falling back to mock")
        return _fallback(target)

    # Step 3: Get unique compound properties + bioactivity
    seen = set()
    compounds = []
    for act in activities:
        mol_id = act.get("molecule_chembl_id")
        if not mol_id or mol_id in seen:
            continue
        seen.add(mol_id)
        props = _get_compound_properties(mol_id)
        if props and props["mw"] > 0:
            # Enrich with bioactivity from the activity record directly
            props["assay_description"] = act.get("assay_description")
            props["bioactivity_type"] = act.get("standard_type")
            props["bioactivity_value"] = str(act.get("standard_value") or "")
            props["bioactivity_units"] = act.get("standard_units")
            props["journal"] = act.get("document_journal")
            props["publication_year"] = act.get("document_year")
            compounds.append(props)
        if len(compounds) >= 15:
            break

    if not compounds:
        return _fallback(target)

    return {
        "target": target,
        "target_chembl_id": target_id,
        "source": source,
        "compounds": compounds,
        "total_retrieved": len(compounds),
    }


def _fallback(target: str) -> Dict:
    """Mock fallback if ChEMBL is unavailable."""
    import random
    MOCK = [
        {"chembl_id": "CHEMBL25", "name": "Aspirin", "mw": 180.16, "logp": 1.19, "hbd": 1, "hba": 4, "tpsa": 63.6},
        {"chembl_id": "CHEMBL112", "name": "Ibuprofen", "mw": 206.29, "logp": 3.97, "hbd": 1, "hba": 2, "tpsa": 37.3},
        {"chembl_id": "CHEMBL192", "name": "Gefitinib", "mw": 446.9, "logp": 3.2, "hbd": 1, "hba": 8, "tpsa": 68.7},
        {"chembl_id": "CHEMBL553", "name": "Erlotinib", "mw": 393.44, "logp": 3.1, "hbd": 1, "hba": 7, "tpsa": 74.7},
        {"chembl_id": "CHEMBL941", "name": "Lapatinib", "mw": 581.06, "logp": 5.0, "hbd": 2, "hba": 8, "tpsa": 107.6},
        {"chembl_id": "CHEMBL2010", "name": "Dasatinib", "mw": 488.01, "logp": 3.1, "hbd": 3, "hba": 9, "tpsa": 120.7},
        {"chembl_id": "CHEMBL3182", "name": "Osimertinib", "mw": 499.62, "logp": 3.9, "hbd": 2, "hba": 7, "tpsa": 91.4},
    ]
    random.seed(hash(target) % 10000)
    selected = random.sample(MOCK, min(7, len(MOCK)))
    return {
        "target": target,
        "source": "ChEMBL (mock fallback)",
        "compounds": selected,
        "total_retrieved": len(selected),
    }
