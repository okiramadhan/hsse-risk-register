"use client";

import React, { useState } from "react";
import { RiskItem } from "@/types/risk";
import { calculateRiskScore, getRiskLevel } from "@/lib/riskUtils";
import { ChevronDown, ChevronUp, Grid3X3 } from "lucide-react";

interface RiskMatrix5x5Props {
  risks: RiskItem[];
  onSelectMatrixCell?: (likelihood: number, severity: number, mode: "initial" | "residual") => void;
  selectedCell?: { likelihood: number; severity: number; mode: "initial" | "residual" } | null;
}

export const RiskMatrix5x5: React.FC<RiskMatrix5x5Props> = ({
  risks,
  onSelectMatrixCell,
  selectedCell,
}) => {
  const [matrixMode, setMatrixMode] = useState<"initial" | "residual">("initial");
  const [isExpanded, setIsExpanded] = useState(true);
  const [showGuideline, setShowGuideline] = useState(false);

  const likelihoodLevels = [5, 4, 3, 2, 1];
  const severityLevels = [1, 2, 3, 4, 5];

  const getCountInCell = (l: number, s: number) => {
    return risks.filter((r) => {
      const itemL = matrixMode === "initial" ? r.initial_likelihood : r.residual_likelihood;
      const itemS = matrixMode === "initial" ? r.initial_severity : r.residual_severity;
      return itemL === l && itemS === s;
    }).length;
  };

  const getCellColor = (score: number, hasCount: boolean) => {
    const level = getRiskLevel(score);
    switch (level) {
      case "High":
        return hasCount
          ? "bg-red-500 text-white font-bold ring-2 ring-red-400/80"
          : "bg-red-500/30 text-red-300 hover:bg-red-500/50";
      case "Moderate to High":
        return hasCount
          ? "bg-amber-500 text-white font-bold ring-2 ring-amber-400/80"
          : "bg-amber-500/30 text-amber-300 hover:bg-amber-500/50";
      case "Moderate":
        return hasCount
          ? "bg-yellow-400 text-slate-950 font-bold ring-2 ring-yellow-300"
          : "bg-yellow-400/30 text-yellow-300 hover:bg-yellow-400/50";
      case "Low to Moderate":
        return hasCount
          ? "bg-lime-500 text-slate-950 font-bold ring-2 ring-lime-400"
          : "bg-lime-500/30 text-lime-300 hover:bg-lime-500/50";
      case "Low":
      default:
        return hasCount
          ? "bg-emerald-500 text-white font-bold ring-2 ring-emerald-400/80"
          : "bg-emerald-500/30 text-emerald-900 hover:bg-emerald-500/50";
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      {/* Header with Mode Toggle & Collapse */}
      <div className="px-4 py-3.5 flex items-center justify-between border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#005BAA]/10 text-[#005BAA] border border-[#005BAA]/20">
            <Grid3X3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
              Matriks Risiko HIRADC 5×5 (Heatmap)
            </h2>
            <span className="text-[10px] text-slate-500 hidden sm:inline">
              Likelihood (Kemungkinan) × Severity (Keparahan) • Klik kotak untuk memfilter data tabel
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Mode Toggle */}
          <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg border border-slate-300 text-[11px]">
            <button
              onClick={() => setMatrixMode("initial")}
              className={`px-2.5 py-1 rounded-md font-bold transition ${
                matrixMode === "initial"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Risiko Awal (Inherent)
            </button>
            <button
              onClick={() => setMatrixMode("residual")}
              className={`px-2.5 py-1 rounded-md font-bold transition ${
                matrixMode === "residual"
                  ? "bg-[#005BAA] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Risiko Residu
            </button>
          </div>

          {/* Collapse Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition"
            title={isExpanded ? "Sembunyikan Matriks" : "Tampilkan Matriks"}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Matrix Body */}
      {isExpanded && (
        <div className="p-4 overflow-x-auto bg-white">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center">
              {/* Y Axis Title */}
              <div className="w-6 -rotate-90 text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center">
                Likelihood
              </div>

              {/* Matrix Grid */}
              <div className="flex-1 space-y-1">
                {likelihoodLevels.map((l) => (
                  <div key={l} className="flex items-center gap-1.5">
                    <span className="w-5 text-right text-[10px] font-bold text-slate-500">L{l}</span>
                    <div className="grid grid-cols-5 gap-1.5 flex-1">
                      {severityLevels.map((s) => {
                        const score = calculateRiskScore(l, s);
                        const count = getCountInCell(l, s);
                        const isActive =
                          selectedCell?.likelihood === l &&
                          selectedCell?.severity === s &&
                          selectedCell?.mode === matrixMode;

                        return (
                          <button
                            key={s}
                            onClick={() => onSelectMatrixCell?.(l, s, matrixMode)}
                            className={`h-9 rounded-lg flex items-center justify-between px-2 text-[10px] transition border border-black/10 shadow-xs ${getCellColor(
                              score,
                              count > 0
                            )} ${isActive ? "ring-2 ring-[#005BAA] scale-105 z-10" : ""}`}
                          >
                            <span className="opacity-80 text-[9px] font-bold">{score}</span>
                            {count > 0 ? (
                              <span className="px-1.5 py-0.5 rounded-full bg-slate-900 text-white font-black text-[9px] shadow-sm">
                                {count}
                              </span>
                            ) : (
                              <span className="opacity-30 text-[9px]">-</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* X Axis Labels */}
                <div className="flex items-center gap-1.5 pt-1">
                  <div className="w-5" />
                  <div className="grid grid-cols-5 gap-1.5 flex-1 text-center">
                    {severityLevels.map((s) => (
                      <span key={s} className="text-[10px] font-bold text-slate-500">
                        S{s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-center text-[9px] font-bold text-slate-500 uppercase tracking-widest pt-0.5">
                  Severity (Konsekuensi)
                </div>
              </div>
            </div>

            {/* Compact Legend & Reference Toggle */}
            <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-emerald-500 shadow-xs" />
                    <span className="text-slate-700 font-semibold">Kat. I (Low 1-3)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-lime-500 shadow-xs" />
                    <span className="text-slate-700 font-semibold">Kat. II (Low to Mod 4)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-yellow-400 shadow-xs" />
                    <span className="text-slate-700 font-semibold">Kat. III (Mod 5-9)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-amber-500 shadow-xs" />
                    <span className="text-slate-700 font-semibold">Kat. IV (Mod to High 10-12)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-red-500 shadow-xs" />
                    <span className="text-slate-700 font-semibold">Kat. V (High 15-25)</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowGuideline(!showGuideline)}
                  className="text-[11px] font-bold text-[#005BAA] hover:underline transition"
                >
                  {showGuideline ? "Tutup Panduan ALARP & Approval" : "Lihat Panduan ALARP & Approval"}
                </button>
              </div>

              {/* Collapsible Guideline Reference Table */}
              {showGuideline && (
                <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl overflow-x-auto text-[11px]">
                  <h4 className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wide">
                    Tingkat Persetujuan HSSE Risk Register Aspek Operasional
                  </h4>
                  <table className="w-full text-left border border-slate-200 divide-y divide-slate-200 bg-white rounded-lg shadow-xs">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 border-r border-slate-200 w-36">Tingkat Risiko</th>
                        <th className="p-2 border-r border-slate-200 w-44">Penerimaan Risiko & ALARP</th>
                        <th className="p-2 border-r border-slate-200 w-48">Tingkat Persetujuan (Approval)</th>
                        <th className="p-2">Tindakan Pengendalian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700">
                      <tr className="bg-red-50/60">
                        <td className="p-2 border-r border-slate-200 font-bold text-red-700">
                          Kategori V<br />
                          <span className="text-[10px] text-red-600">Tinggi (High) (15 - 25)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 text-red-700 font-semibold">
                          Tidak dapat diterima<br /><span className="italic text-[10px] font-normal">(Unacceptable)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-900">
                          Pimpinan Tertinggi Perusahaan
                        </td>
                        <td className="p-2 text-[10px] leading-relaxed">
                          • Menunda pekerjaan/proyek/operasi hingga rencana mitigasi jangka panjang dilakukan dan mengurangi risiko sampai tingkat Medium.<br />
                          • Penerapan dispensasi & mitigasi jangka pendek wajib disetujui Pimpinan Tertinggi Perusahaan.<br />
                          • Analisis risiko semi-quantitative jika berpotensi multiple fatalities.
                        </td>
                      </tr>
                      <tr className="bg-amber-50/60">
                        <td className="p-2 border-r border-slate-200 font-bold text-amber-800">
                          Kategori IV<br />
                          <span className="text-[10px] text-amber-700">Moderate ke Tinggi (10 - 12)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 text-amber-800 font-semibold">
                          Tidak dapat ditoleransi<br /><span className="italic text-[10px] font-normal">(Not tolerable)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-900">
                          Senior Manager / Setara
                        </td>
                        <td className="p-2 text-[10px] leading-relaxed">
                          • Menunda pekerjaan/proyek hingga rencana mitigasi jangka panjang mengurangi risiko ke tingkat Medium.<br />
                          • Dispensasi & mitigasi jangka pendek disetujui Senior Manager/Setara.<br />
                          • Monitoring berkala untuk memastikan penurunan tingkat risiko.
                        </td>
                      </tr>
                      <tr className="bg-yellow-50/60">
                        <td className="p-2 border-r border-slate-200 font-bold text-yellow-800">
                          Kategori III<br />
                          <span className="text-[10px] text-yellow-700">Moderate (5 - 9)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 text-yellow-800 font-semibold">
                          Dapat ditoleransi jika biaya reduksi sangat tidak proporsional <strong className="text-yellow-900">(ALARP)</strong>
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-900">
                          Risk Owner / Manager / Setara
                        </td>
                        <td className="p-2 text-[10px] leading-relaxed">
                          Mitigasi jangka pendek dilakukan dengan persetujuan Risk Owner/Pemilik Risiko/Manager/Setara untuk program pengurangan risiko berkesinambungan.
                        </td>
                      </tr>
                      <tr className="bg-lime-50/60">
                        <td className="p-2 border-r border-slate-200 font-bold text-lime-800">
                          Kategori II<br />
                          <span className="text-[10px] text-lime-700">Rendah ke Mod (Low to Mod) (4)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 text-lime-800 font-semibold">
                          Dapat ditoleransi<br /><span className="italic text-[10px] font-normal">(Tolerable)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-900">
                          Satu Tingkat diatas PIC / Pimpinan Area / Pemilik Risiko
                        </td>
                        <td className="p-2 text-[10px] leading-relaxed">
                          Secara umum dapat ditoleransi. Mitigasi jangka pendek dengan persetujuan 1 tingkat diatas PIC/Pimpinan Area.
                        </td>
                      </tr>
                      <tr className="bg-emerald-50/60">
                        <td className="p-2 border-r border-slate-200 font-bold text-emerald-800">
                          Kategori I<br />
                          <span className="text-[10px] text-emerald-700">Rendah (Low) (1 - 3)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 text-emerald-800 font-semibold">
                          Dapat diterima<br /><span className="italic text-[10px] font-normal">(Acceptable)</span>
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-900">
                          Satu Tingkat diatas PIC / Pimpinan Area / Pemilik Risiko
                        </td>
                        <td className="p-2 text-[10px] leading-relaxed">
                          Secara umum dapat diterima, pengelolaan tertanam untuk mencapai <em>Zero Incident</em>. Persetujuan 1 tingkat diatas PIC.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
