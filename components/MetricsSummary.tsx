"use client";

import React from "react";
import { ShieldAlert, AlertTriangle, AlertCircle, CheckCircle2, Layers } from "lucide-react";
import { RiskItem } from "@/types/risk";
import { getRiskLevel } from "@/lib/riskUtils";

interface MetricsSummaryProps {
  risks: RiskItem[];
  selectedLevelFilter: string | null;
  onSelectLevelFilter: (level: string | null) => void;
}

export const MetricsSummary: React.FC<MetricsSummaryProps> = ({
  risks,
  selectedLevelFilter,
  onSelectLevelFilter,
}) => {
  const counts = {
    total: risks.length,
    low: 0,
    medium: 0,
    high: 0,
    extreme: 0,
    open: 0,
    inProgress: 0,
    closed: 0,
  };

  risks.forEach((r) => {
    const level = getRiskLevel(r.initial_risk_score);
    if (level === "Low") counts.low++;
    else if (level === "Medium") counts.medium++;
    else if (level === "High") counts.high++;
    else if (level === "Extreme") counts.extreme++;

    if (r.status === "Open") counts.open++;
    else if (r.status === "In Progress") counts.inProgress++;
    else if (r.status === "Closed") counts.closed++;
  });

  const cards = [
    {
      id: null,
      label: "Total Teridentifikasi",
      count: counts.total,
      badge: `${counts.open} Open`,
      badgeColor: "bg-slate-800 text-slate-300",
      dot: "bg-slate-400",
      icon: Layers,
      textColor: "text-slate-100",
    },
    {
      id: "Low",
      label: "Low (1 - 4)",
      count: counts.low,
      badge: "Dapat Diterima",
      badgeColor: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
      dot: "bg-emerald-500",
      icon: CheckCircle2,
      textColor: "text-emerald-400",
    },
    {
      id: "Medium",
      label: "Medium (5 - 9)",
      count: counts.medium,
      badge: "Perlu Mitigasi",
      badgeColor: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
      dot: "bg-amber-400",
      icon: AlertCircle,
      textColor: "text-amber-400",
    },
    {
      id: "High",
      label: "High (10 - 15)",
      count: counts.high,
      badge: "Tindakan Cepat",
      badgeColor: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
      dot: "bg-orange-500",
      icon: AlertTriangle,
      textColor: "text-orange-400",
    },
    {
      id: "Extreme",
      label: "Extreme (16 - 25)",
      count: counts.extreme,
      badge: "Prioritas Kritis",
      badgeColor: "bg-red-500/10 text-red-400 border border-red-500/20",
      dot: "bg-red-500",
      icon: ShieldAlert,
      textColor: "text-red-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card) => {
        const isSelected = selectedLevelFilter === card.id;

        return (
          <button
            key={card.label}
            onClick={() => onSelectLevelFilter(isSelected ? null : card.id)}
            className={`text-left rounded-xl p-3.5 bg-slate-900 border transition-all duration-150 relative ${
              isSelected
                ? "border-emerald-500 ring-1 ring-emerald-500 bg-slate-850"
                : "border-slate-800/90 hover:border-slate-700 hover:bg-slate-850/60"
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${card.dot}`} />
                <span className="text-[11px] font-semibold text-slate-400">
                  {card.label}
                </span>
              </div>
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${card.badgeColor}`}>
                {card.badge}
              </span>
            </div>

            <div className="flex items-baseline justify-between mt-1">
              <div className={`text-2xl font-extrabold ${card.textColor}`}>
                {card.count}
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                {counts.total > 0 ? `${Math.round((card.count / counts.total) * 100)}%` : "0%"}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
