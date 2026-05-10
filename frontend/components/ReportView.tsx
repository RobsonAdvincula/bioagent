"use client";

import ReactMarkdown from "react-markdown";

export default function ReportView({ report }: { report: string }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-6">
      <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-4">
        Full Report
      </h3>
      <div className="prose prose-invert prose-sm max-w-none
        prose-headings:text-slate-200 prose-headings:font-mono
        prose-p:text-slate-300 prose-p:leading-relaxed
        prose-strong:text-slate-200
        prose-code:text-blue-400 prose-code:bg-slate-800 prose-code:px-1 prose-code:rounded
        prose-blockquote:border-blue-500 prose-blockquote:text-slate-400
        prose-table:text-sm prose-th:text-slate-400 prose-td:text-slate-300
        prose-li:text-slate-300
        prose-hr:border-slate-700">
        <ReactMarkdown>{report}</ReactMarkdown>
      </div>
    </div>
  );
}
