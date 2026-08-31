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
      case "Extreme":
        return hasCount
          ? "bg-red-500 text-white font-bold ring-2 ring-red-400/80"
          : "bg-red-500/30 text-red-300 hover:bg-red-500/50";
      case "High":
        return hasCount
          ? "bg-orange-500 text-white font-bold ring-2 ring-orange-400/80"
          : "bg-orange-500/30 text-orange-300 hover:bg-orange-500/50";
      case "Medium":
        return hasCount
          ? "bg-amber-400 text-slate-950 font-bold ring-2 ring-amber-300"
          : "bg-amber-400/30 text-amber-300 hover:bg-amber-400/50";
      case "Low":
      default:
        return hasCount
          ? "bg-emerald-500 text-white font-bold ring-2 ring-emerald-400/80"
          : "bg-emerald-500/30 text-emerald-300 hover:bg-emerald-500/50";
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
      
      {/* Header with Collapsible Toggle */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="p-1 rounded-md bg-emerald-500/10 text-emerald-400">
            <Grid3X3 className="w-4 h-4" />
          </div>
          <h2 className="text-xs font-bold text-slate-100">
            Matriks Risiko HIRADC (5x5)
          </h2>
          <span className="text-[10px] text-slate-400 hidden sm:inline">
            • Klik kotak untuk memfilter data
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Toggle */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
            <button
              onClick={() => setMatrixMode("initial")}
              className={`px-2.5 py-1 rounded-md font-medium transition ${
                matrixMode === "initial"
                  ? "bg-slate-800 text-emerald-400 font-bold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Initial
            </button>
            <button
              onClick={() => setMatrixMode("residual")}
              className={`px-2.5 py-1 rounded-md font-medium transition ${
                matrixMode === "residual"
                  ? "bg-slate-800 text-emerald-400 font-bold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Residual
            </button>
          </div>

          {/* Collapse Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title={isExpanded ? "Sembunyikan Matriks" : "Tampilkan Matriks"}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Matrix Body */}
      {isExpanded && (
        <div className="p-4 overflow-x-auto">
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
                            className={`h-9 rounded-lg flex items-center justify-between px-2 text-[10px] transition border border-black/20 ${getCellColor(
                              score,
                              count > 0
                            )} ${isActive ? "ring-2 ring-white scale-105 z-10" : ""}`}
                          >
                            <span className="opacity-70 text-[9px] font-medium">{score}</span>
                            {count > 0 ? (
                              <span className="px-1.5 py-0.5 rounded-full bg-slate-950/90 text-white font-extrabold text-[9px]">
                                {count}
                              </span>
                            ) : (
                              <span className="opacity-20 text-[9px]">-</span>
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
                  Severity
                </div>
              </div>
            </div>

            {/* Compact Legend */}
            <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-center gap-4 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-emerald-500" /> Low (1-4)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-amber-400" /> Medium (5-9)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-orange-500" /> High (10-15)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-red-500" /> Extreme (16-25)
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
