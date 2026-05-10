"use client";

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

function PhaseLabel({ phase }: { phase?: number | null }) {
  if (!phase) return <span className="text-slate-600 text-xs">—</span>;
  const colors: Record<number, string> = {
    1: "bg-yellow-900/30 text-yellow-400 border-yellow-700/40",
    2: "bg-orange-900/30 text-orange-400 border-orange-700/40",
    3: "bg-blue-900/30 text-blue-400 border-blue-700/40",
    4: "bg-green-900/30 text-green-400 border-green-700/40",
  };
  return (
    <span className={`text-xs px-1.5 py-0.5 rounded border ${colors[phase] || "bg-slate-800 text-slate-400 border-slate-600"}`}>
      Phase {phase}
    </span>
  );
}

export default function CandidatesTable({ candidates }: { candidates: Compound[] }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
        <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">
          Top Candidates
        </h3>
        <span className="text-xs text-slate-500 font-mono">ChEMBL REST API</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-800">
              <th className="px-4 py-2">Rank</th>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">MW (Da)</th>
              <th className="px-4 py-2">LogP</th>
              <th className="px-4 py-2">QED</th>
              <th className="px-4 py-2">ADMET</th>
              <th className="px-4 py-2">Phase</th>
              <th className="px-4 py-2">Bioactivity</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <>
                <tr key={c.chembl_id} className="border-b border-slate-800 hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3 font-mono text-blue-400 font-bold">#{c.rank}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-200">{c.name}</div>
                    <div className="text-xs text-slate-500 font-mono">{c.chembl_id}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{c.molecule_type || "—"}</td>
                  <td className="px-4 py-3 text-slate-300">{c.molecular_weight}</td>
                  <td className="px-4 py-3 text-slate-300">{c.logp}</td>
                  <td className="px-4 py-3">
                    {c.qed_score != null ? (
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-12 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500 rounded-full" style={{ width: `${c.qed_score * 100}%` }} />
                        </div>
                        <span className="text-slate-300 text-xs">{c.qed_score.toFixed(2)}</span>
                      </div>
                    ) : <span className="text-slate-600 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-12 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${c.admet_score * 100}%` }} />
                      </div>
                      <span className="text-slate-300 text-xs">{c.admet_score}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><PhaseLabel phase={c.max_phase} /></td>
                  <td className="px-4 py-3">
                    {c.bioactivity_type && c.bioactivity_value && c.bioactivity_value !== "NA" && c.bioactivity_value !== "" ? (
                      <span className="text-xs text-slate-300">
                        <span className="text-blue-400 font-mono">{c.bioactivity_type}</span>
                        <span className="text-slate-400"> = {parseFloat(c.bioactivity_value).toLocaleString()} {c.bioactivity_units}</span>
                      </span>
                    ) : <span className="text-slate-600 text-xs">—</span>}
                  </td>
                </tr>
                {c.assay_description && (
                  <tr key={`${c.chembl_id}-assay`} className="border-b border-slate-800/50 bg-slate-900/50">
                    <td className="px-4 pb-2" />
                    <td className="px-4 pb-2 pt-0" colSpan={8}>
                      <p className="text-xs text-slate-500 italic leading-relaxed">
                        📄 {c.assay_description}
                        {c.journal && <span className="ml-2 text-slate-600">— {c.journal}{c.publication_year ? `, ${c.publication_year}` : ""}</span>}
                      </p>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
