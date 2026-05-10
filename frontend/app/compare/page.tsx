"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_BASE = "https://bioagent.advx.us/api/v1";

type AnalysisSummary = {
  id: string;
  target: string;
  timestamp: string;
  candidates_retrieved: number;
  candidates_passed: number;
  elapsed_seconds: number;
  source: string;
};

type Compound = {
  chembl_id: string;
  name: string;
  rank: number;
  admet_score: number;
  molecular_weight: number;
  logp: number;
  lipinski_pass: boolean;
  qed_score?: number;
  bioactivity_type?: string;
  bioactivity_value?: string;
  bioactivity_units?: string;
};

type FullAnalysis = {
  id: string;
  target: string;
  timestamp: string;
  candidates_retrieved: number;
  candidates_passed: number;
  elapsed_seconds: number;
  source: string;
  ai_summary: string;
  top_candidates: Compound[];
};

export default function ComparePage() {
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [selectedA, setSelectedA] = useState<string>("");
  const [selectedB, setSelectedB] = useState<string>("");
  const [dataA, setDataA] = useState<FullAnalysis | null>(null);
  const [dataB, setDataB] = useState<FullAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/analyses`)
      .then((r) => r.json())
      .then((d) => setAnalyses(d.analyses || []));
  }, []);

  async function handleCompare() {
    if (!selectedA || !selectedB || selectedA === selectedB) return;
    setLoading(true);
    try {
      const [resA, resB] = await Promise.all([
        fetch(`${API_BASE}/analyses/${selectedA}`).then((r) => r.json()),
        fetch(`${API_BASE}/analyses/${selectedB}`).then((r) => r.json()),
      ]);
      setDataA(resA);
      setDataB(resB);
    } finally {
      setLoading(false);
    }
  }

  // Find overlapping compounds
  const overlaps = dataA && dataB
    ? dataA.top_candidates.filter((a) =>
        dataB.top_candidates.some((b) => b.chembl_id === a.chembl_id)
      )
    : [];

  const onlyInA = dataA && dataB
    ? dataA.top_candidates.filter((a) =>
        !dataB.top_candidates.some((b) => b.chembl_id === a.chembl_id)
      )
    : [];

  const onlyInB = dataA && dataB
    ? dataB.top_candidates.filter((b) =>
        !dataA.top_candidates.some((a) => a.chembl_id === b.chembl_id)
      )
    : [];

  return (
    <main className="min-h-screen bg-[#0a0f1e] text-slate-200 px-4 py-12">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs font-mono text-slate-500 hover:text-blue-400 transition-colors flex items-center gap-1.5">
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            BioAgent
          </Link>
          <span className="text-xs font-mono text-blue-400 bg-blue-900/30 border border-blue-700/40 px-3 py-1 rounded-full">
            Comparison View
          </span>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-slate-100">Compare Analyses</h1>
          <p className="text-slate-400 text-sm mt-1">Select two analyses to compare compounds, scores and overlaps.</p>
        </div>

        {/* Selector */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Analysis A", value: selectedA, set: setSelectedA, other: selectedB },
            { label: "Analysis B", value: selectedB, set: setSelectedB, other: selectedA },
          ].map(({ label, value, set, other }) => (
            <div key={label} className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-3">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">{label}</label>
              <select
                value={value}
                onChange={(e) => set(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-slate-200 text-sm font-mono focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="">Select analysis…</option>
                {analyses.map((a) => (
                  <option key={a.id} value={a.id} disabled={a.id === other}>
                    {a.target} — {new Date(a.timestamp).toLocaleDateString("pt-PT")} ({a.candidates_passed} passed)
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <button
          onClick={handleCompare}
          disabled={!selectedA || !selectedB || selectedA === selectedB || loading}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-3 rounded-xl transition-colors text-sm"
        >
          {loading ? "Loading…" : "Compare →"}
        </button>

        {/* Results */}
        {dataA && dataB && (
          <div className="space-y-8">

            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-4">
              {[dataA, dataB].map((d, i) => (
                <div key={d.id} className={`bg-slate-900 border rounded-xl p-5 space-y-2 ${i === 0 ? "border-blue-700/50" : "border-purple-700/50"}`}>
                  <div className={`text-xs font-mono uppercase tracking-widest ${i === 0 ? "text-blue-400" : "text-purple-400"}`}>
                    Analysis {i === 0 ? "A" : "B"}
                  </div>
                  <div className="text-2xl font-bold text-slate-100">{d.target}</div>
                  <div className="text-xs font-mono text-slate-500">
                    {new Date(d.timestamp).toLocaleString("pt-PT")}
                  </div>
                  <div className="flex gap-4 pt-2 text-sm">
                    <span><span className={`font-bold ${i === 0 ? "text-blue-400" : "text-purple-400"}`}>{d.candidates_retrieved}</span> <span className="text-slate-500">screened</span></span>
                    <span><span className={`font-bold ${i === 0 ? "text-blue-400" : "text-purple-400"}`}>{d.candidates_passed}</span> <span className="text-slate-500">passed</span></span>
                    <span><span className="text-green-400 font-mono text-xs">{d.elapsed_seconds}s</span></span>
                  </div>
                  <div className="text-xs text-slate-600 font-mono">{d.source}</div>
                </div>
              ))}
            </div>

            {/* Overlap stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Shared Compounds", value: overlaps.length, color: "text-green-400" },
                { label: "Only in A", value: onlyInA.length, color: "text-blue-400" },
                { label: "Only in B", value: onlyInB.length, color: "text-purple-400" },
              ].map((s) => (
                <div key={s.label} className="bg-slate-900 border border-slate-700 rounded-lg p-4 text-center">
                  <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-slate-500 font-mono mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Shared compounds */}
            {overlaps.length > 0 && (
              <div className="bg-slate-900 border border-green-800/40 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-700 bg-green-900/10">
                  <h3 className="text-xs font-mono text-green-400 uppercase tracking-widest">Shared Compounds — appear in both analyses</h3>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-500 uppercase tracking-wider border-b border-slate-800">
                      <th className="px-4 py-2 text-left">Compound</th>
                      <th className="px-4 py-2 text-center">Rank A</th>
                      <th className="px-4 py-2 text-center">ADMET A</th>
                      <th className="px-4 py-2 text-center">Rank B</th>
                      <th className="px-4 py-2 text-center">ADMET B</th>
                      <th className="px-4 py-2 text-center">Δ Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overlaps.map((c) => {
                      const matchB = dataB.top_candidates.find((b) => b.chembl_id === c.chembl_id)!;
                      const delta = (c.admet_score - matchB.admet_score).toFixed(2);
                      return (
                        <tr key={c.chembl_id} className="border-b border-slate-800 hover:bg-slate-800/40">
                          <td className="px-4 py-3">
                            <div className="text-slate-200 font-medium">{c.name}</div>
                            <div className="text-xs font-mono text-slate-500">{c.chembl_id}</div>
                          </td>
                          <td className="px-4 py-3 text-center text-blue-400 font-mono">#{c.rank}</td>
                          <td className="px-4 py-3 text-center text-slate-300">{c.admet_score}</td>
                          <td className="px-4 py-3 text-center text-purple-400 font-mono">#{matchB.rank}</td>
                          <td className="px-4 py-3 text-center text-slate-300">{matchB.admet_score}</td>
                          <td className={`px-4 py-3 text-center font-mono text-sm ${Number(delta) > 0 ? "text-green-400" : Number(delta) < 0 ? "text-red-400" : "text-slate-500"}`}>
                            {Number(delta) > 0 ? "+" : ""}{delta}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Side by side */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { data: dataA, unique: onlyInA, color: "blue", label: "A" },
                { data: dataB, unique: onlyInB, color: "purple", label: "B" },
              ].map(({ data, unique, color, label }) => (
                <div key={label} className={`bg-slate-900 border border-${color}-800/40 rounded-xl overflow-hidden`}>
                  <div className={`px-5 py-3 border-b border-slate-700 bg-${color}-900/10`}>
                    <h3 className={`text-xs font-mono text-${color}-400 uppercase tracking-widest`}>
                      Only in {label} — {data.target}
                    </h3>
                  </div>
                  {unique.length === 0 ? (
                    <p className="px-5 py-4 text-xs text-slate-500 font-mono">All compounds shared.</p>
                  ) : (
                    <ul className="divide-y divide-slate-800">
                      {unique.map((c) => (
                        <li key={c.chembl_id} className="px-5 py-3 flex items-center justify-between">
                          <div>
                            <div className="text-slate-200 text-sm font-medium">{c.name}</div>
                            <div className="text-xs font-mono text-slate-500">{c.chembl_id}</div>
                          </div>
                          <div className="text-right">
                            <div className={`text-${color}-400 font-mono text-sm`}>#{c.rank}</div>
                            <div className="text-xs text-slate-500">ADMET {c.admet_score}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            {/* AI Summaries side by side */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { data: dataA, color: "blue", label: "A" },
                { data: dataB, color: "purple", label: "B" },
              ].map(({ data, color, label }) => (
                <div key={label} className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-3">
                  <h3 className={`text-xs font-mono text-${color}-400 uppercase tracking-widest`}>
                    AI Interpretation — {data.target} ({label})
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{data.ai_summary}</p>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    </main>
  );
}
