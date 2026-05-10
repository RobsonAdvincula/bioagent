"use client";

type Step = {
  step: string;
  status: "completed" | "failed" | "skipped";
  details?: string;
};

export default function PipelineLog({ steps }: { steps: Step[] }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-4">
      <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-3">
        Pipeline Execution Log
      </h3>
      <ul className="space-y-2">
        {steps.map((step, i) => (
          <li key={i} className="flex items-start gap-2 text-sm font-mono">
            <span className={step.status === "completed" ? "text-green-400" : "text-red-400"}>
              {step.status === "completed" ? "✓" : "✗"}
            </span>
            <span className="text-slate-300">{step.step}</span>
            {step.details && (
              <span className="text-slate-500 text-xs mt-0.5">— {step.details}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
