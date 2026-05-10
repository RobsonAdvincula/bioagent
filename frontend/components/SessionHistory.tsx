"use client";

import { useEffect, useState } from "react";

type Session = {
  session_id: string;
  target: string;
  created_at: string;
  previous_queries: string[];
};

type Props = {
  onSelect: (target: string) => void;
  refreshTrigger: number;
};

export default function SessionHistory({ onSelect, refreshTrigger }: Props) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5004/api/v1/sessions")
      .then((r) => r.json())
      .then((data) => setSessions(data.sessions || []))
      .catch(() => {});
  }, [refreshTrigger]);

  if (sessions.length === 0) return null;

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3 text-xs font-mono text-slate-400 hover:text-slate-200 uppercase tracking-widest transition-colors"
      >
        <span className="flex items-center gap-2">
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Session History
          <span className="bg-blue-900/40 text-blue-400 border border-blue-700/40 px-1.5 py-0.5 rounded-full text-xs">
            {sessions.length}
          </span>
        </span>
        <svg
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-slate-700 divide-y divide-slate-800">
          {sessions.map((s) => (
            <div
              key={s.session_id}
              className="flex items-center justify-between px-5 py-3 hover:bg-slate-800/50 transition-colors group"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-200">{s.target}</span>
                  <span className="text-xs font-mono text-slate-500">{s.session_id.slice(0, 8)}…</span>
                </div>
                <div className="text-xs text-slate-500 font-mono">
                  {new Date(s.created_at).toLocaleString("pt-PT", {
                    day: "2-digit", month: "short", year: "numeric",
                    hour: "2-digit", minute: "2-digit"
                  })}
                </div>
              </div>
              <button
                onClick={() => onSelect(s.target)}
                className="text-xs text-blue-400 hover:text-blue-300 font-mono opacity-0 group-hover:opacity-100 transition-opacity border border-blue-700/40 px-3 py-1 rounded-lg"
              >
                Re-run →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
