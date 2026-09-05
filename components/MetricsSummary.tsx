"use client";

import React from "react";
import { ShieldAlert, AlertTriangle, AlertCircle, CheckCircle2, Layers } from "lucide-react";
import { RiskItem } from "@/types/risk";
import { getRiskLevel } from "@/lib/riskUtils";

interface MetricsSummaryProps {
  risks: RiskItem[];
  selectedZone?: string;
  selectedLevelFilter: string | null;
  onSelectLevelFilter: (level: string | null) => void;
}

export const MetricsSummary: React.FC<MetricsSummaryProps> = ({
  risks,
  selectedZone = "ALL",
  selectedLevelFilter,
  onSelectLevelFilter,
}) => {
  const filteredRisks = React.useMemo(() => {
    if (!selectedZone || selectedZone === "ALL") return risks;
    const targetLoc = selectedZone.toLowerCase().trim();
    return risks.filter((r) => {
      const itemLoc = (r.location || r.zone || "Jatibarang").toLowerCase().trim();
      return itemLoc.includes(targetLoc) || targetLoc.includes(itemLoc);
    });
  }, [risks, selectedZone]);

  const counts = {
    total: filteredRisks.length,
    low: 0,
    lowModerate: 0,
    moderate: 0,
    moderateHigh: 0,
    high: 0,
    open: 0,
    inProgress: 0,
    closed: 0,
  };

  filteredRisks.forEach((r) => {
    const level = getRiskLevel(r.initial_risk_score);
    if (level === "Low") counts.low++;
    else if (level === "Low to Moderate") counts.lowModerate++;
    else if (level === "Moderate") counts.moderate++;
    else if (level === "Moderate to High") counts.moderateHigh++;
    else if (level === "High") counts.high++;

    if (r.status === "Open") counts.open++;
    else if (r.status === "In Progress") counts.inProgress++;
    else if (r.status === "Closed") counts.closed++;
  });

  const cards = [
    {
      id: null,
      category: "Semua",
      label: "Total Teridentifikasi",
      scoreRange: "Semua Skor",
      count: counts.total,
      badge: `${counts.open} Open`,
      badgeColor: "bg-slate-100 text-slate-700 border border-slate-300",
      dot: "bg-slate-500",
      icon: Layers,
      textColor: "text-slate-900",
    },
    {
      id: "Low",
      category: "Kategori I",
      label: "Low (1 - 3)",
      scoreRange: "1 - 3",
      count: counts.low,
      badge: "Dapat Diterima",
      badgeColor: "bg-emerald-50 text-emerald-700 border border-emerald-300",
      dot: "bg-emerald-500",
      icon: CheckCircle2,
      textColor: "text-emerald-700",
    },
    {
      id: "Low to Moderate",
      category: "Kategori II",
      label: "Low to Moderate (4)",
      scoreRange: "4",
      count: counts.lowModerate,
      badge: "Dapat Ditoleransi",
      badgeColor: "bg-lime-50 text-lime-800 border border-lime-300",
      dot: "bg-lime-600",
      icon: CheckCircle2,
      textColor: "text-lime-700",
    },
    {
      id: "Moderate",
      category: "Kategori III",
      label: "Moderate (5 - 9)",
      scoreRange: "5 - 9",
      count: counts.moderate,
      badge: "ALARP",
      badgeColor: "bg-amber-50 text-amber-800 border border-amber-300",
      dot: "bg-amber-500",
      icon: AlertCircle,
      textColor: "text-amber-700",
    },
    {
      id: "Moderate to High",
      category: "Kategori IV",
      label: "Moderate to High (10 - 12)",
      scoreRange: "10 - 12",
      count: counts.moderateHigh,
      badge: "Tdk Ditoleransi",
      badgeColor: "bg-orange-50 text-orange-800 border border-orange-300",
      dot: "bg-orange-500",
      icon: AlertTriangle,
      textColor: "text-orange-700",
    },
    {
      id: "High",
      category: "Kategori V",
      label: "High (15 - 25)",
      scoreRange: "15 - 25",
      count: counts.high,
      badge: "Tdk Diterima",
      badgeColor: "bg-red-50 text-red-800 border border-red-300",
      dot: "bg-[#ED1C24]",
      icon: ShieldAlert,
      textColor: "text-[#ED1C24]",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((card) => {
        const isSelected = selectedLevelFilter === card.id;

        return (
          <button
            key={card.label}
            onClick={() => onSelectLevelFilter(isSelected ? null : card.id)}
            className={`text-left rounded-xl p-3.5 bg-white border transition-all duration-150 relative shadow-sm hover:shadow-md ${
              isSelected
                ? "border-[#005BAA] ring-2 ring-[#005BAA]/30 bg-blue-50/40"
                : "border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60"
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${card.dot}`} />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  {card.category}
                </span>
              </div>
              <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-bold ${card.badgeColor}`}>
                {card.badge}
              </span>
            </div>

            <div className="text-xs font-bold text-slate-800 truncate mb-1">
              {card.label}
            </div>

            <div className="flex items-baseline justify-between mt-1">
              <div className={`text-2xl font-black ${card.textColor}`}>
                {card.count}
              </div>
              <div className="text-[10px] font-bold text-slate-400">
                {counts.total > 0 ? `${Math.round((card.count / counts.total) * 100)}%` : "0%"}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
