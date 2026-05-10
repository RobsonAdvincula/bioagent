"""
Supabase Client
-----------------
Handles session persistence and report history.

Expected Supabase table: sessions
Schema:
  - id: uuid (primary key)
  - session_id: text (unique)
  - target: text
  - created_at: timestamptz
  - previous_queries: jsonb (array of strings)
  - generated_reports: jsonb (array of report markdown strings)
"""

import os
from supabase import create_client, Client
from typing import Optional, Dict
import json

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")

_client: Optional[Client] = None


def get_client() -> Client:
    global _client
    if _client is None:
        if not SUPABASE_URL or not SUPABASE_KEY:
            raise ValueError("SUPABASE_URL and SUPABASE_KEY must be set in environment variables.")
        _client = create_client(SUPABASE_URL, SUPABASE_KEY)
    return _client


def get_session(session_id: str) -> Optional[Dict]:
    """Retrieves an existing session by session_id."""
    try:
        client = get_client()
        result = client.table("sessions").select("*").eq("session_id", session_id).execute()
        if result.data:
            return result.data[0]
    except Exception as e:
        print(f"[Supabase] Failed to get session: {e}")
    return None


def create_session(session_id: str, target: str) -> Optional[Dict]:
    """Creates a new session record."""
    try:
        client = get_client()
        result = client.table("sessions").insert({
            "session_id": session_id,
            "target": target,
            "previous_queries": [],
            "generated_reports": [],
        }).execute()
        if result.data:
            return result.data[0]
    except Exception as e:
        print(f"[Supabase] Failed to create session: {e}")
    return None


def save_analysis(
    session_id: str,
    target: str,
    pipeline_log: list,
    candidates_retrieved: int,
    candidates_passed: int,
    top_candidates: list,
    ai_summary: str,
    report: str,
    elapsed_seconds: float,
    source: str,
) -> Optional[str]:
    """Saves a full analysis to the analyses table. Returns the analysis id."""
    try:
        client = get_client()
        result = client.table("analyses").insert({
            "session_id": session_id,
            "target": target,
            "pipeline_log": pipeline_log,
            "candidates_retrieved": candidates_retrieved,
            "candidates_passed": candidates_passed,
            "top_candidates": top_candidates,
            "ai_summary": ai_summary,
            "report": report,
            "elapsed_seconds": elapsed_seconds,
            "source": source,
        }).execute()
        if result.data:
            return result.data[0]["id"]
    except Exception as e:
        print(f"[Supabase] Failed to save analysis: {e}")
    return None


def list_analyses(limit: int = 30) -> list:
    """Returns recent analyses ordered by timestamp."""
    try:
        client = get_client()
        result = client.table("analyses").select(
            "id, session_id, target, timestamp, candidates_retrieved, candidates_passed, source, elapsed_seconds"
        ).order("timestamp", desc=True).limit(limit).execute()
        return result.data or []
    except Exception as e:
        print(f"[Supabase] Failed to list analyses: {e}")
    return []


def get_analysis(analysis_id: str) -> Optional[Dict]:
    """Returns a full analysis by id."""
    try:
        client = get_client()
        result = client.table("analyses").select("*").eq("id", analysis_id).execute()
        if result.data:
            return result.data[0]
    except Exception as e:
        print(f"[Supabase] Failed to get analysis: {e}")
    return None


def list_sessions(limit: int = 20) -> list:
    """Returns the most recent sessions ordered by created_at."""
    try:
        client = get_client()
        result = client.table("sessions").select("session_id, target, created_at, previous_queries").order("created_at", desc=True).limit(limit).execute()
        return result.data or []
    except Exception as e:
        print(f"[Supabase] Failed to list sessions: {e}")
    return []


def update_session(session_id: str, target: str, report: str) -> bool:
    """Appends the latest query and report to an existing session."""
    try:
        client = get_client()
        existing = get_session(session_id)

        if not existing:
            return False

        previous_queries = existing.get("previous_queries", [])
        generated_reports = existing.get("generated_reports", [])

        if target not in previous_queries:
            previous_queries.append(target)
        generated_reports.append(report[:500])  # store first 500 chars as preview

        client.table("sessions").update({
            "previous_queries": previous_queries,
            "generated_reports": generated_reports,
        }).eq("session_id", session_id).execute()

        return True
    except Exception as e:
        print(f"[Supabase] Failed to update session: {e}")
    return False
