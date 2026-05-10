"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PipelineLog from "@/components/PipelineLog";
import CandidatesTable from "@/components/CandidatesTable";
import ReportView from "@/components/ReportView";
import ExportPDF from "@/components/ExportPDF";
import WorkspaceHistory from "@/components/WorkspaceHistory";

const API_BASE = "https://bioagent.advx.us/api/v1";

type PipelineStep = {
  step: string;
  status: "completed" | "failed" | "skipped";
  details?: string;
};

type Compound = {
  rank: number;
  name: string;
  chembl_id: string;
  molecular_weight: number;
  logp: number;
  admet_score: number;
  lipinski_pass: boolean;
  molecule_type?: string;
  qed_score?: number;
  max_phase?: number;
  assay_description?: string;
  bioactivity_type?: string;
  bioactivity_value?: string;
  bioactivity_units?: string;
  journal?: string;
  publication_year?: number;
};

type AnalysisResult = {
  session_id: string;
  target: string;
  timestamp: string;
  execution_log: PipelineStep[];
  candidates_retrieved: number;
  candidates_passed_filters: number;
  top_candidates: Compound[];
  ai_summary: string;
  report: string;
  limitations: string;
};

export default function Home() {
  const router = useRouter();
  const supabase = createClient();

  const [target, setTarget] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"summary" | "report">("summary");
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [loadedFromHistory, setLoadedFromHistory] = useState(false);

  async function handleAnalyze() {
    if (!target.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    setElapsedSeconds(null);
    setLoadedFromHistory(false);

    const start = Date.now();

    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: target.trim() }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      const elapsed = ((Date.now() - start) / 1000).toFixed(1);
      setElapsedSeconds(Number(elapsed));
      setResult(data);
      setActiveTab("summary");
      setHistoryRefresh((n) => n + 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function handleReload(analysis: any) {
    setResult({
      session_id: analysis.session_id,
      target: analysis.target,
      timestamp: analysis.timestamp,
      execution_log: analysis.pipeline_log || [],
      candidates_retrieved: analysis.candidates_retrieved,
      candidates_passed_filters: analysis.candidates_passed,
      top_candidates: analysis.top_candidates || [],
      ai_summary: analysis.ai_summary,
      report: analysis.report,
      limitations: "This analysis is computational only. ADMET scores are heuristic. All results require experimental validation.",
    });
    setElapsedSeconds(analysis.elapsed_seconds || null);
    setTarget(analysis.target);
    setActiveTab("summary");
    setLoadedFromHistory(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="min-h-screen bg-[#0a0f1e] text-slate-200 px-4 py-12">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-blue-900/30 border border-blue-700/40 rounded-full px-3 py-1 text-xs text-blue-400 font-mono mb-2">
            Research Preview
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-100">
            Bio<span className="text-blue-400">Agent</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            AI-assisted molecular analysis and structured prioritization for small research teams.
          </p>
          <div className="flex items-center justify-center gap-4 pt-1">
            <a href="/compare" className="text-xs font-mono text-slate-500 hover:text-blue-400 transition-colors flex items-center gap-1">
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Compare Analyses
            </a>
            <span className="text-slate-700">·</span>
            <a href="/docs" target="_blank" className="text-xs font-mono text-slate-500 hover:text-blue-400 transition-colors">
              API Docs
            </a>
            <span className="text-slate-700">·</span>
            <button
              onClick={async () => { await supabase.auth.signOut(); router.push("/login"); }}
              className="text-xs font-mono text-slate-500 hover:text-red-400 transition-colors"
            >
              Sair
            </button>
          </div>
        </div>

        {/* Input */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 space-y-4">
          <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
            Target / Protein
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
              placeholder="e.g. EGFR, COX2, TNF, TP53"
              className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono text-sm transition-colors"
            />
            <button
              onClick={handleAnalyze}
              disabled={loading || !target.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium px-6 py-3 rounded-lg transition-colors text-sm min-w-[120px]"
            >
              {loading ? (
                <span className="flex items-center gap-2 justify-center">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Analyzing
                </span>
              ) : "Analyze"}
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Pipeline: ChEMBL query → Lipinski filter → ADMET scoring → AI interpretation → Report
          </p>
        </div>

        {/* Workspace History */}
        <WorkspaceHistory
          refreshTrigger={historyRefresh}
          onReload={handleReload}
          apiBase={API_BASE}
        />

        {/* Error */}
        {error && (
          <div className="bg-red-900/20 border border-red-700/40 rounded-lg px-4 py-3 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">

            {/* Loaded from history badge */}
            {loadedFromHistory && (
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400 bg-amber-900/20 border border-amber-700/40 rounded-lg px-4 py-2">
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Loaded from history — {new Date(result.timestamp).toLocaleString("pt-PT")}
              </div>
            )}

            {/* Workflow compression banner */}
            <div className="bg-blue-950/40 border border-blue-800/40 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-6 text-sm">
                <span>
                  <span className="text-blue-400 font-bold">{result.candidates_retrieved}</span>
                  <span className="text-slate-500 ml-1.5">compounds screened</span>
                </span>
                <span>
                  <span className="text-blue-400 font-bold">{result.candidates_passed_filters}</span>
                  <span className="text-slate-500 ml-1.5">candidates prioritized</span>
                </span>
                <span>
                  <span className="text-blue-400 font-bold">{result.top_candidates.length}</span>
                  <span className="text-slate-500 ml-1.5">top ranked</span>
                </span>
              </div>
              {elapsedSeconds !== null && (
                <span className="text-xs font-mono text-green-400 bg-green-900/20 border border-green-800/40 px-3 py-1 rounded-full">
                  ✓ Completed in {elapsedSeconds}s
                </span>
              )}
            </div>

            {/* Meta */}
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>Session: {result.session_id.slice(0, 8)}…</span>
              <span>{result.timestamp}</span>
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded-full border border-blue-700/40 text-blue-400 bg-blue-900/20">
                  Research Preview
                </span>
                <ExportPDF
                  target={result.target}
                  sessionId={result.session_id}
                  timestamp={result.timestamp}
                  candidates={result.top_candidates}
                  aiSummary={result.ai_summary}
                  pipelineLog={result.execution_log}
                  candidatesRetrieved={result.candidates_retrieved}
                  candidatesPassed={result.candidates_passed_filters}
                  limitations={result.limitations}
                  elapsedSeconds={elapsedSeconds}
                />
              </div>
            </div>

            {/* Pipeline Log */}
            <PipelineLog steps={result.execution_log} />

            {/* Candidates Table */}
            <CandidatesTable candidates={result.top_candidates} />

            {/* AI Summary + Report tabs */}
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
                      {result.ai_summary}
                    </p>
                    <div className="mt-4 pt-4 border-t border-slate-800">
                      <p className="text-xs text-slate-500 font-mono">
                        ⚠ {result.limitations}
                      </p>
                    </div>
                  </div>
                ) : (
                  <ReportView report={result.report} />
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </main>
  );
}
