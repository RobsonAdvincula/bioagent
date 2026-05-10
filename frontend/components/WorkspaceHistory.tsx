"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type AnalysisSummary = {
  id: string;
  session_id: string;
  target: string;
  timestamp: string;
  candidates_retrieved: number;
  candidates_passed: number;
  source: string;
  elapsed_seconds: number;
};

type FullAnalysis = {
  id: string;
  target: string;
  timestamp: string;
  pipeline_log: { step: string; status: string; details?: string }[];
  candidates_retrieved: number;
  candidates_passed: number;
  top_candidates: unknown[];
  ai_summary: string;
  report: string;
  elapsed_seconds: number;
  source: string;
};

type Props = {
  refreshTrigger: number;
  onReload: (analysis: FullAnalysis) => void;
  apiBase: string;
};

export default function WorkspaceHistory({ refreshTrigger, onReload, apiBase }: Props) {
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${apiBase}/analyses`)
      .then((r) => r.json())
      .then((data) => setAnalyses(data.analyses || []))
      .catch(() => {});
  }, [refreshTrigger, apiBase]);

  if (analyses.length === 0) return null;

  async function handleReload(id: string) {
    setLoading(id);
    try {
      const res = await fetch(`${apiBase}/analyses/${id}`);
      const data = await res.json();
      onReload(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3 text-xs font-mono text-slate-400 hover:text-slate-200 uppercase tracking-widest transition-colors"
      >
        <span className="flex items-center gap-2">
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0l-4-4m4 4l-4 4" />
          </svg>
          Workspace History
          <span className="bg-blue-900/40 text-blue-400 border border-blue-700/40 px-1.5 py-0.5 rounded-full text-xs">
            {analyses.length}
          </span>
        </span>
        <svg className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-slate-700 divide-y divide-slate-800">
          {analyses.map((a) => (
            <div key={a.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-800/40 transition-colors group">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-200">{a.target}</span>
                  <span className="text-xs font-mono text-slate-500">{a.candidates_retrieved} compounds</span>
                  <span className="text-xs font-mono text-slate-600">{a.candidates_passed} passed</span>
                  {a.elapsed_seconds && (
                    <span className="text-xs text-green-500 font-mono">{a.elapsed_seconds}s</span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 font-mono">
                  <span>{new Date(a.timestamp).toLocaleString("pt-PT", {
                    day: "2-digit", month: "short", year: "numeric",
                    hour: "2-digit", minute: "2-digit"
                  })}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-600">{a.source}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleReload(a.id)}
                  disabled={loading === a.id}
                  className="text-xs text-blue-400 hover:text-blue-300 font-mono border border-blue-700/40 px-3 py-1.5 rounded-lg disabled:opacity-50 flex items-center gap-1.5"
                >
                  {loading === a.id ? (
                    <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                  ) : "Load"}
                </button>
                <Link
                  href={`/session/${a.id}`}
                  className="text-xs text-slate-400 hover:text-slate-200 font-mono border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Open
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
