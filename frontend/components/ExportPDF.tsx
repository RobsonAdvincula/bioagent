"use client";

import { useState } from "react";

type Compound = {
  rank: number;
  name: string;
  chembl_id: string;
  molecular_weight: number;
  logp: number;
  admet_score: number;
  lipinski_pass: boolean;
};

type PipelineStep = {
  step: string;
  status: string;
  details?: string;
};

type Props = {
  target: string;
  sessionId: string;
  timestamp: string;
  candidates: Compound[];
  aiSummary: string;
  pipelineLog: PipelineStep[];
  candidatesRetrieved: number;
  candidatesPassed: number;
  limitations: string;
  elapsedSeconds: number | null;
};

export default function ExportPDF(props: Props) {
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const pageW = 210;
      const margin = 18;
      const contentW = pageW - margin * 2;
      let y = 20;

      const colors = {
        bg: [10, 15, 30] as [number, number, number],
        blue: [59, 130, 246] as [number, number, number],
        white: [226, 232, 240] as [number, number, number],
        muted: [100, 116, 139] as [number, number, number],
        green: [52, 211, 153] as [number, number, number],
        border: [51, 65, 85] as [number, number, number],
        rowAlt: [15, 23, 42] as [number, number, number],
        dark: [30, 41, 59] as [number, number, number],
      };

      // Background
      doc.setFillColor(...colors.bg);
      doc.rect(0, 0, 210, 297, "F");

      // Header bar
      doc.setFillColor(...colors.blue);
      doc.rect(0, 0, 210, 28, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("BioAgent", margin, 13);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(200, 220, 255);
      doc.text("AI-Assisted Molecular Analysis Report", margin, 20);

      doc.setTextColor(200, 220, 255);
      doc.setFontSize(8);
      doc.text("Research Preview", pageW - margin, 13, { align: "right" });
      doc.text(props.timestamp, pageW - margin, 20, { align: "right" });

      y = 36;

      // Meta info row
      doc.setFillColor(...colors.dark);
      doc.roundedRect(margin, y, contentW, 14, 2, 2, "F");
      doc.setTextColor(...colors.muted);
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.text(`Target: `, margin + 4, y + 5.5);
      doc.setTextColor(...colors.white);
      doc.setFont("helvetica", "bold");
      doc.text(props.target.toUpperCase(), margin + 16, y + 5.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...colors.muted);
      doc.text(`Session: ${props.sessionId.slice(0, 8)}…`, margin + 4, y + 10.5);
      if (props.elapsedSeconds !== null) {
        doc.setTextColor(...colors.green);
        doc.text(`✓ Completed in ${props.elapsedSeconds}s`, pageW - margin - 4, y + 5.5, { align: "right" });
      }
      y += 20;

      // Stats row
      const statW = (contentW - 8) / 3;
      const stats = [
        { label: "Compounds Screened", value: String(props.candidatesRetrieved) },
        { label: "Candidates Prioritized", value: String(props.candidatesPassed) },
        { label: "Top Ranked", value: String(props.candidates.length) },
      ];
      stats.forEach((stat, i) => {
        const x = margin + i * (statW + 4);
        doc.setFillColor(...colors.dark);
        doc.roundedRect(x, y, statW, 16, 2, 2, "F");
        doc.setTextColor(...colors.blue);
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(stat.value, x + statW / 2, y + 8, { align: "center" });
        doc.setTextColor(...colors.muted);
        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(stat.label, x + statW / 2, y + 13, { align: "center" });
      });
      y += 22;

      // Pipeline Log
      doc.setTextColor(...colors.blue);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text("PIPELINE EXECUTION LOG", margin, y);
      y += 5;
      doc.setFillColor(...colors.dark);
      doc.roundedRect(margin, y, contentW, props.pipelineLog.length * 7 + 4, 2, 2, "F");
      y += 4;
      props.pipelineLog.forEach((step) => {
        const icon = step.status === "completed" ? "✓" : "✗";
        doc.setTextColor(step.status === "completed" ? 52 : 248, step.status === "completed" ? 211 : 113, step.status === "completed" ? 153 : 113);
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "bold");
        doc.text(icon, margin + 3, y);
        doc.setTextColor(...colors.white);
        doc.setFont("helvetica", "normal");
        doc.text(step.step, margin + 9, y);
        if (step.details) {
          doc.setTextColor(...colors.muted);
          doc.text(`— ${step.details}`, margin + 9 + doc.getTextWidth(step.step) + 2, y);
        }
        y += 7;
      });
      y += 4;

      // Top Candidates Table
      doc.setTextColor(...colors.blue);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text("TOP CANDIDATES", margin, y);
      y += 5;

      const cols = ["Rank", "Name", "ChEMBL ID", "MW (Da)", "LogP", "ADMET", "Lipinski"];
      const colW = [14, 38, 28, 18, 14, 18, 18];
      let xPos = margin;

      // Table header
      doc.setFillColor(...colors.blue);
      doc.rect(margin, y, contentW, 8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(7);
      doc.setFont("helvetica", "bold");
      cols.forEach((col, i) => {
        doc.text(col, xPos + 2, y + 5.5);
        xPos += colW[i];
      });
      y += 8;

      // Table rows
      props.candidates.forEach((c, idx) => {
        doc.setFillColor(...(idx % 2 === 0 ? colors.dark : colors.rowAlt));
        doc.rect(margin, y, contentW, 8, "F");
        xPos = margin;
        const row = [
          `#${c.rank}`,
          c.name,
          c.chembl_id,
          String(c.molecular_weight),
          String(c.logp),
          String(c.admet_score),
          c.lipinski_pass ? "Pass" : "Fail",
        ];
        row.forEach((val, i) => {
          if (i === 0) doc.setTextColor(...colors.blue);
          else if (i === 6) doc.setTextColor(c.lipinski_pass ? 52 : 248, c.lipinski_pass ? 211 : 113, c.lipinski_pass ? 153 : 113);
          else doc.setTextColor(...colors.white);
          doc.setFont("helvetica", i === 0 ? "bold" : "normal");
          doc.setFontSize(7.5);
          doc.text(val, xPos + 2, y + 5.5);
          xPos += colW[i];
        });
        y += 8;
      });
      y += 6;

      // AI Interpretation
      doc.setTextColor(...colors.blue);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text("AI-ASSISTED INTERPRETATION", margin, y);
      y += 2;
      doc.setTextColor(...colors.muted);
      doc.setFontSize(7);
      doc.setFont("helvetica", "italic");
      doc.text("Structured interpretation based on algorithmic ranking — does not introduce new scientific data.", margin, y + 4);
      y += 8;

      doc.setFillColor(...colors.dark);
      const summaryLines = doc.splitTextToSize(props.aiSummary, contentW - 8);
      doc.roundedRect(margin, y, contentW, summaryLines.length * 5 + 8, 2, 2, "F");
      y += 6;
      doc.setTextColor(...colors.white);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      summaryLines.forEach((line: string) => {
        doc.text(line, margin + 4, y);
        y += 5;
      });
      y += 6;

      // Limitations — inline, no new page
      doc.setTextColor(...colors.muted);
      doc.setFontSize(7);
      doc.setFont("helvetica", "italic");
      const limLines = doc.splitTextToSize(`⚠ ${props.limitations}`, contentW);
      const limHeight = limLines.length * 4.5 + 4;
      if (y + limHeight + 16 > 284) {
        // fits remaining space — just continue
      }
      limLines.forEach((line: string) => {
        doc.text(line, margin, y);
        y += 4.5;
      });

      // Footer
      doc.setFillColor(...colors.dark);
      doc.rect(0, 284, 210, 13, "F");
      doc.setTextColor(...colors.muted);
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.text("Generated by BioAgent v0.1.0 — AI-assisted scientific workflow platform", margin, 292);
      doc.text("Results require experimental validation.", pageW - margin, 292, { align: "right" });

      const filename = `BioAgent_${props.target}_${props.timestamp.slice(0, 10)}.pdf`;
      doc.save(filename);
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setExporting(false);
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800 disabled:text-slate-500 border border-slate-600 text-slate-200 text-xs font-mono px-4 py-2 rounded-lg transition-colors"
    >
      {exporting ? (
        <>
          <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          Exporting…
        </>
      ) : (
        <>
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export PDF
        </>
      )}
    </button>
  );
}
