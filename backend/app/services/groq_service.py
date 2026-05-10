"""
Groq Service
--------------
Groq is used ONLY for:
  - Synthesizing findings into scientific language
  - Explaining the algorithmic ranking
  - Structuring the executive summary

Groq does NOT rank, score, or decide scientific outcomes.
"""

import os
from typing import List, Dict
from groq import Groq

def _get_client() -> Groq:
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY not set in environment variables.")
    return Groq(api_key=api_key)

SYSTEM_PROMPT = """You are a scientific writing assistant for a drug discovery workflow tool called BioAgent.
Your role is to synthesize computational analysis results into clear, structured, and scientifically credible summaries.

Rules:
- Write in a formal but accessible scientific tone
- Never invent data or scores — only interpret what is provided
- Always acknowledge computational limitations
- Structure your output clearly with sections
- Be concise and precise — avoid filler language
- Never claim results are definitive — always recommend experimental validation
"""


def generate_summary(target: str, top_candidates: List[Dict]) -> str:
    """
    Generates an AI-assisted scientific summary of the top ranked candidates.
    The ranking was determined algorithmically — Groq only explains it.
    """
    candidates_text = "\n".join([
        f"- Rank #{c['rank']}: {c['name']} ({c['chembl_id']}) | "
        f"MW: {c['mw']} Da | LogP: {c['logp']} | "
        f"ADMET Score: {c['admet_score']} | "
        f"Lipinski: {'Pass' if c['lipinski_pass'] else 'Fail'}"
        for c in top_candidates
    ])

    user_prompt = f"""
Target: {target}

The following compounds were retrieved from ChEMBL and ranked algorithmically
using Lipinski's Rule of Five and a heuristic ADMET scoring model:

{candidates_text}

Please provide:
1. A brief scientific interpretation of the top candidates (2-3 sentences)
2. Key observations about the physicochemical profile of the shortlist
3. Suggested next steps for experimental validation

Keep it under 200 words. Be precise and scientifically grounded.
"""

    response = _get_client().chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.3,
        max_tokens=400,
    )

    return response.choices[0].message.content.strip()
