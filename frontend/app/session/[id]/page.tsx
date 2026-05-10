"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PipelineLog from "@/components/PipelineLog";
import CandidatesTable from "@/components/CandidatesTable";
import ReportView from "@/components/ReportView";
import ExportPDF from "@/components/ExportPDF";
import Link from "next/link";

const API_BASE = "https://bioagent.advx.us/api/v1";

type PipelineStep = {
  step: string;
  status: "completed" | "failed" | "skipped";
  details?: string;
};

export default function SessionPage() {
  const params = useParams();
  const id = params.id as string;

  const [analysis, setAnalysis] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"summary" | "report">("summary");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/analyses/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Analysis not found");
        return r.json();
      })
      .then(setAnalysis)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0a0f1e] flex items-center justify-center">
        <div className="text-slate-400 font-mono text-sm flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          Loading analysis…
        </div>
      </main>
    );
  }

  if (error || !analysis) {
    return (
      <main className="min-h-screen bg-[#0a0f1e] flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-red-400 font-mono text-sm">{error || "Analysis not found"}</p>
          <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm font-mono">← Back to BioAgent</Link>
        </div>
      </main>
    );
  }

  const pipelineLog = (analysis.pipeline_log as PipelineStep[]) || [];
  const topCandidates = (analysis.top_candidates as unknown[]) || [];

  return (
    <main className="min-h-screen bg-[#0a0f1e] text-slate-200 px-4 py-12">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs font-mono text-slate-500 hover:text-blue-400 transition-colors flex items-center gap-1.5">
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            BioAgent
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={copyLink}
              className="flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              {copied ? "Copied!" : "Copy Link"}
            </button>
            <ExportPDF
              target={String(analysis.target)}
              sessionId={String(analysis.session_id)}
              timestamp={String(analysis.timestamp)}
              candidates={topCandidates as Parameters<typeof ExportPDF>[0]["candidates"]}
              aiSummary={String(analysis.ai_summary)}
              pipelineLog={pipelineLog}
              candidatesRetrieved={Number(analysis.candidates_retrieved)}
              candidatesPassed={Number(analysis.candidates_passed)}
              limitations="This analysis is computational only. ADMET scores are heuristic. All results require experimental validation."
              elapsedSeconds={Number(analysis.elapsed_seconds) || null}
            />
          </div>
        </div>

        {/* Title */}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold text-slate-100">
              {String(analysis.target)}
            </h1>
            <span className="text-xs font-mono text-blue-400 bg-blue-900/30 border border-blue-700/40 px-2 py-0.5 rounded-full">
              Research Preview
            </span>
          </div>
          <p className="text-xs font-mono text-slate-500">
            {new Date(String(analysis.timestamp)).toLocaleString("pt-PT", {
              day: "2-digit", month: "long", year: "numeric",
              hour: "2-digit", minute: "2-digit"
            })} · {analysis.source as string} · {analysis.elapsed_seconds as number}s
          </p>
        </div>

        {/* Stats */}
        <div className="bg-blue-950/40 border border-blue-800/40 rounded-xl px-6 py-4 flex flex-wrap gap-6">
          <span><span className="text-blue-400 font-bold">{analysis.candidates_retrieved as number}</span><span className="text-slate-500 ml-1.5 text-sm">compounds screened</span></span>
          <span><span className="text-blue-400 font-bold">{analysis.candidates_passed as number}</span><span className="text-slate-500 ml-1.5 text-sm">candidates prioritized</span></span>
          <span><span className="text-blue-400 font-bold">{topCandidates.length}</span><span className="text-slate-500 ml-1.5 text-sm">top ranked</span></span>
          <span className="text-xs font-mono text-green-400 bg-green-900/20 border border-green-800/40 px-3 py-1 rounded-full self-center">
            ✓ {analysis.elapsed_seconds as number}s
          </span>
        </div>

        {/* Pipeline Log */}
        <PipelineLog steps={pipelineLog} />

        {/* Candidates */}
        <CandidatesTable candidates={topCandidates as Parameters<typeof CandidatesTable>[0]["candidates"]} />

        {/* Tabs */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
          <div className="flex border-b border-slate-700">
            {(["summary", "report"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-xs font-mono uppercase tracking-widest transition-colors ${
                  activeTab === tab
                    ? "text-blue-400 border-b-2 border-blue-400 bg-slate-800/50"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {tab === "summary" ? "AI Interpretation" : "Full Report"}
              </button>
            ))}
          </div>
          <div className="p-6">
            {activeTab === "summary" ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 font-mono italic">
                  Structured interpretation based on algorithmic ranking — does not introduce new scientific data.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {String(analysis.ai_summary)}
                </p>
              </div>
            ) : (
              <ReportView report={String(analysis.report)} />
            )}
          </div>
        </div>

        {/* Session URL */}
        <div className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-mono text-slate-500">Permanent link to this analysis</span>
          <span className="text-xs font-mono text-blue-400 truncate max-w-xs">/session/{id}</span>
        </div>

      </div>
    </main>
  );
}
