"use client";

import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { RiskItem } from "@/types/risk";
import { BarChart3, Activity, AlertTriangle, Layers, Printer, Download, X, Eye } from "lucide-react";

interface TopHazardAnalyticsProps {
  risks: RiskItem[];
  selectedZone?: string;
}

export const TopHazardAnalytics: React.FC<TopHazardAnalyticsProps> = ({ risks, selectedZone = "ALL" }) => {
  const [viewMode, setViewMode] = useState<"HAZARD" | "ACTIVITY">("HAZARD");
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Filter risks by selected zone/location if active
  const filteredRisks = useMemo(() => {
    if (!selectedZone || selectedZone === "ALL") return risks;
    const targetLoc = selectedZone.toLowerCase().trim();
    return risks.filter((r) => {
      const itemLoc = (r.location || r.zone || "Jatibarang").toLowerCase().trim();
      return itemLoc.includes(targetLoc) || targetLoc.includes(itemLoc);
    });
  }, [risks, selectedZone]);

  // Aggregate Frequency & Max Score based on selected view mode (Hazard vs Activity)
  const analyticsData = useMemo(() => {
    const map = new Map<string, { count: number; maxScore: number; locations: Set<string> }>();

    filteredRisks.forEach((item) => {
      let rawKey = viewMode === "HAZARD" ? item.hazard_threat : item.activity;
      rawKey = rawKey?.trim() || (viewMode === "HAZARD" ? "Unspecified Hazard" : "Aktivitas Umum");

      // If key is empty or just dash "-", give readable title
      if (rawKey === "-" || !rawKey) {
        rawKey = viewMode === "HAZARD" ? "Bahaya Umum" : "Aktivitas Operasional";
      }

      const score = Number(item.initial_risk_score) || (item.initial_likelihood * item.initial_severity);

      if (!map.has(rawKey)) {
        map.set(rawKey, {
          count: 0,
          maxScore: 0,
          locations: new Set<string>(),
        });
      }

      const entry = map.get(rawKey)!;
      entry.count += 1;
      if (score > entry.maxScore) entry.maxScore = score;
      if (item.location || item.zone) entry.locations.add(item.location || item.zone || "Jatibarang");
    });

    const list = Array.from(map.entries()).map(([label, data]) => ({
      label,
      count: data.count,
      maxScore: data.maxScore,
      locations: Array.from(data.locations).join(", "),
    }));

    list.sort((a, b) => b.count - a.count || b.maxScore - a.maxScore);

    return list.slice(0, 10); // Top 10
  }, [filteredRisks, viewMode]);

  const maxFreq = useMemo(() => {
    if (analyticsData.length === 0) return 1;
    const maxVal = Math.max(...analyticsData.map((h) => h.count));
    return Math.max(maxVal, 5);
  }, [analyticsData]);

  const isHazard = viewMode === "HAZARD";

  const handlePrint = () => {
    document.body.classList.add("printing-modal");
    setTimeout(() => {
      window.print();
      document.body.classList.remove("printing-modal");
    }, 300);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl border shadow-2xs ${isHazard
            ? "bg-orange-50 text-orange-600 border-orange-200"
            : "bg-blue-50 text-[#005BAA] border-blue-200"
            }`}>
            {isHazard ? <BarChart3 className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              Analisa Top 10 Risk Berdasarkan {isHazard ? "Hazard" : "Activity"}
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isHazard ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-[#005BAA]"
                }`}>
                {isHazard ? "Kategori Bahaya" : "Kategori Aktivitas"}
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Distribusi frekuensi {isHazard ? "potensi bahaya & ancaman" : "aktivitas / kegiatan operasional"} untuk prioritas penanganan HSSE.
            </p>
          </div>
        </div>

        {/* Action Controls: Tabs & Download/Preview PDF */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {/* Tabs: Activity vs Hazard */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode("ACTIVITY")}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer ${viewMode === "ACTIVITY"
                ? "bg-[#005BAA] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Activity</span>
            </button>
            <button
              onClick={() => setViewMode("HAZARD")}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer ${viewMode === "HAZARD"
                ? "bg-[#EA580C] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Hazard</span>
            </button>
          </div>

          {/* Download / Print PDF Button */}
          <button
            onClick={() => setShowPrintModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-300 rounded-xl shadow-2xs hover:border-slate-400 transition cursor-pointer"
            title="Download / Cetak PDF Grafik"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span>PDF Grafik</span>
          </button>
        </div>
      </div>

      {/* Grid: Table & Bar Chart side-by-side (Matching Excel Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Side: Top 10 Table */}
        <div className="lg:col-span-4 border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="bg-slate-100 px-3 py-2 border-b border-slate-200 font-bold text-slate-800 text-xs flex justify-between items-center">
            <span>Top 10 Risk - {isHazard ? "Hazard" : "Activity"}</span>
            <span className="text-[10px] text-slate-500 font-medium">Freq</span>
          </div>
          <div className="divide-y divide-slate-100 bg-white text-xs">
            {analyticsData.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                Belum ada data {isHazard ? "bahaya (hazard)" : "aktivitas (activity)"} yang tercatat.
              </div>
            ) : (
              analyticsData.map((item, idx) => (
                <div
                  key={item.label}
                  className="px-3 py-2 flex items-center justify-between hover:bg-slate-50 transition"
                >
                  <div className="flex items-start gap-2 max-w-[80%]">
                    <span className="font-mono text-slate-400 font-bold text-[11px] w-4 pt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="font-medium text-slate-800 line-clamp-1 text-[11.5px]" title={item.label}>
                        {item.label}
                      </div>
                      {item.locations && (
                        <div className="text-[9.5px] text-slate-400 truncate max-w-[170px]">
                          📍 {item.locations}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className={`font-mono font-bold px-2 py-0.5 rounded-md border text-xs ${isHazard
                    ? "text-orange-700 bg-orange-50 border-orange-200"
                    : "text-[#005BAA] bg-blue-50 border-blue-200"
                    }`}>
                    {item.count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Professional 3D-styled Vertical Bar Chart */}
        <div className="lg:col-span-8 border border-slate-200 bg-slate-50/40 rounded-xl p-4 sm:p-5 flex flex-col justify-between min-h-[300px]">
          <div className="text-center font-bold text-xs text-slate-700 mb-6 uppercase tracking-wider">
            Top 10 High Risk - {isHazard ? "Hazard Category" : "Activity Category"}
          </div>

          {analyticsData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
              Tidak ada data untuk divisualisasikan
            </div>
          ) : (
            <div className="space-y-2">
              {/* Chart Grid Lines & Bars */}
              <div className="h-56 flex items-end justify-between gap-1.5 sm:gap-3 border-b border-slate-300 pb-1 relative px-1">
                {/* Horizontal Guide Lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-30">
                  <div className="border-b border-slate-400 border-dashed w-full"></div>
                  <div className="border-b border-slate-400 border-dashed w-full"></div>
                  <div className="border-b border-slate-400 border-dashed w-full"></div>
                  <div className="border-b border-slate-400 border-dashed w-full"></div>
                </div>

                {analyticsData.map((item) => {
                  const heightPercent = Math.max(12, Math.round((item.count / maxFreq) * 100));

                  return (
                    <div
                      key={item.label}
                      className="flex-1 flex flex-col items-center justify-end h-full z-10 group relative"
                    >
                      {/* Tooltip on Hover */}
                      <div className="absolute -top-10 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap z-20">
                        <span className="font-bold">{item.label}</span>: {item.count} Kasus
                      </div>

                      {/* Number Label Above Bar */}
                      <span className={`font-mono font-black text-xs mb-1 transition ${isHazard ? "text-slate-800 group-hover:text-orange-600" : "text-slate-800 group-hover:text-[#005BAA]"
                        }`}>
                        {item.count}
                      </span>

                      {/* 3D-styled Vertical Bar */}
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[42px] rounded-t-sm shadow-md border-t border-l border-r transition-all duration-300 group-hover:brightness-110 group-hover:scale-y-[1.02] origin-bottom relative overflow-hidden ${isHazard
                          ? "bg-gradient-to-t from-[#EA580C] via-[#F97316] to-[#FB923C] border-orange-300"
                          : "bg-gradient-to-t from-[#005BAA] via-[#0284C7] to-[#38BDF8] border-blue-300"
                          }`}
                      >
                        {/* 3D light reflection highlight */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-white/40"></div>
                        <div className="absolute top-0 right-0 bottom-0 w-1 bg-black/15"></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Labels: Hazard / Activity Names */}
              <div className="flex justify-between gap-1.5 sm:gap-3 px-1 pt-1">
                {analyticsData.map((item) => (
                  <div
                    key={item.label}
                    className="flex-1 text-center"
                    title={item.label}
                  >
                    <p className="text-[9.5px] sm:text-[10px] text-slate-600 font-medium line-clamp-2 leading-tight break-words">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PRINT PREVIEW MODAL — rendered via Portal directly into <body> */}
      {showPrintModal && createPortal(
        <div className="print-portal">
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto print-overlay-backdrop">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-5xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh] printable-document">
              {/* Modal Header Toolbar (Hidden during browser printing) */}
              <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white print-toolbar">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400">
                    <Printer className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">
                      Pratinjau PDF: Analisa Top 10 {isHazard ? "Hazard" : "Activity"}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Dokumen siap cetak / simpan sebagai PDF berstandar resmi HSSE PT Pertamina EP Zona 7.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#005BAA] hover:bg-blue-600 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Cetak / Simpan PDF</span>
                  </button>
                  <button
                    onClick={() => setShowPrintModal(false)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Document Body (Print View) */}
              <div className="p-8 overflow-y-auto space-y-6 text-slate-900 font-sans">
                {/* Pertamina Formal Document Header */}
                <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#005BAA] flex items-center justify-center text-white font-black text-lg">
                      P
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold uppercase tracking-wide text-slate-900">
                        PT PERTAMINA EP - REGIONAL 2 ZONA 7
                      </h2>
                      <p className="text-xs text-slate-600 font-medium">
                        HSSE Management System • Executive Risk Analytics Report
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-600">
                    <p className="font-bold text-slate-900 uppercase">
                      LAPORAN TOP 10 {isHazard ? "HAZARD" : "ACTIVITY"} • {selectedZone !== "ALL" ? `${selectedZone} FIELD` : "SEMUA LOKASI"}
                    </p>
                    <p>Tanggal Cetak: {new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</p>
                  </div>
                </div>

                {/* Title & Metadata */}
                <div className="text-center space-y-1">
                  <h1 className="text-lg font-black uppercase text-slate-900">
                    DISTRIBUSI & ANALISA TOP 10 {isHazard ? "POTENSI BAHAYA (HAZARD)" : "AKTIVITAS OPERASIONAL (ACTIVITY)"}
                  </h1>
                  <p className="text-xs text-slate-600 font-semibold">
                    Lokasi / Lapangan: <span className="text-[#005BAA] uppercase font-bold">{selectedZone !== "ALL" ? `${selectedZone} Field` : "Seluruh Lapangan Operasional Zona 7 (Jatibarang, Subang, Tambun, OGT)"}</span> • Total Data: {filteredRisks.length} Risiko
                  </p>
                </div>

                {/* Grid: Table & Bar Chart side-by-side in PDF */}
                <div className="grid grid-cols-12 gap-6 items-start border border-slate-300 rounded-xl p-5 bg-white">
                  {/* Table Left (5 cols) */}
                  <div className="col-span-5 border border-slate-300 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-100 border-b border-slate-300 font-bold text-slate-800 text-[11px]">
                        <tr>
                          <th className="py-2 px-3 w-10 text-center border-r border-slate-300">NO</th>
                          <th className="py-2 px-3 border-r border-slate-300">{isHazard ? "Kategori Bahaya (Hazard)" : "Nama Aktivitas (Activity)"}</th>
                          <th className="py-2 px-3 w-14 text-center">Freq</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-[11px]">
                        {analyticsData.map((item, idx) => (
                          <tr key={item.label}>
                            <td className="py-2 px-3 text-center font-bold text-slate-600 border-r border-slate-300">
                              {idx + 1}
                            </td>
                            <td className="py-2 px-3 font-medium text-slate-800 border-r border-slate-300">
                              {item.label}
                            </td>
                            <td className="py-2 px-3 text-center font-bold text-orange-700 bg-orange-50/50">
                              {item.count}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Bar Chart Right (7 cols) */}
                  <div className="col-span-7 border border-slate-300 rounded-lg p-4 bg-slate-50 flex flex-col justify-between min-h-[300px]">
                    <div className="text-center font-bold text-xs text-slate-800 mb-6 uppercase tracking-wider">
                      Grafik Frekuensi Top 10 {isHazard ? "Hazard Category" : "Activity Category"}
                    </div>

                    <div className="space-y-2">
                      <div className="h-56 flex items-end justify-between gap-2 border-b border-slate-400 pb-1 relative px-2">
                        {analyticsData.map((item) => {
                          const heightPercent = Math.max(15, Math.round((item.count / maxFreq) * 100));

                          return (
                            <div
                              key={item.label}
                              className="flex-1 flex flex-col items-center justify-end h-full z-10"
                            >
                              <span className="font-mono font-black text-xs mb-1 text-slate-900">
                                {item.count}
                              </span>
                              <div
                                style={{ height: `${heightPercent}%` }}
                                className={`w-full max-w-[36px] rounded-t-sm border border-slate-700 ${isHazard
                                  ? "bg-[#EA580C]"
                                  : "bg-[#005BAA]"
                                  }`}
                              ></div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Bottom Labels */}
                      <div className="flex justify-between gap-2 px-1 pt-1">
                        {analyticsData.map((item) => (
                          <div
                            key={item.label}
                            className="flex-1 text-center"
                          >
                            <p className="text-[9px] text-slate-700 font-bold line-clamp-2 leading-tight">
                              {item.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Formal 3 Signatures */}
                <div className="mt-8 pt-4 grid grid-cols-3 gap-8 text-center text-[10px]">
                  <div className="flex flex-col items-center">
                    <p className="text-slate-600 mb-12 font-medium">Disusun oleh:</p>
                    <div className="w-48 border-b border-slate-700"></div>
                    <p className="font-bold text-slate-900 pt-1 text-[10.5px]">Risk Owner / Risk Coordinator</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="text-slate-600 mb-12 font-medium">Ditinjau oleh:</p>
                    <div className="w-48 border-b border-slate-700"></div>
                    <p className="font-bold text-slate-900 pt-1 text-[10.5px]">Senior Analyst HSSE PMSRM</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="text-slate-600 mb-12 font-medium">Disetujui oleh:</p>
                    <div className="w-48 border-b border-slate-700"></div>
                    <p className="font-bold text-slate-900 pt-1 text-[10.5px]">Manager HSSE</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
