"use client";

import React from "react";
import { RiskItem } from "@/types/risk";
import { getRiskLevel, CONTROL_HIERARCHY_ORDER, CONTROL_TYPE_LABELS, parseControlsString } from "@/lib/riskUtils";
import { ShieldCheck, Printer, ArrowLeft } from "lucide-react";

interface PrintReportViewProps {
  risks: RiskItem[];
  selectedLocation?: string;
  onBack: () => void;
}

export const PrintReportView: React.FC<PrintReportViewProps> = ({ risks, selectedLocation, onBack }) => {
  const triggerPrint = () => {
    window.print();
  };

  const displayLocation =
    selectedLocation && selectedLocation !== "Semua Lokasi (Zona 7)"
      ? `${selectedLocation} Field`
      : "Jatibarang, Subang, Tambun & OGT Field";

  return (
    <div className="min-h-screen bg-white text-slate-900 p-4 sm:p-6 print:p-0 font-sans">
      {/* Non-print control bar */}
      <div className="max-w-[98%] mx-auto mb-6 flex items-center justify-between print:hidden bg-slate-900 text-white p-4 rounded-xl shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dashboard</span>
          </button>
          <span className="text-xs text-slate-300">
            Pratinjau Cetak Risk Register — Lokasi: <strong>{displayLocation}</strong> ({risks.length} Data)
          </span>
        </div>
        <button
          onClick={triggerPrint}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#005BAA] hover:bg-[#004C8C] text-white font-bold text-xs shadow-md cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Sekarang (Print / PDF)</span>
        </button>
      </div>

      {/* Printable Report Layout */}
      <div className="max-w-[98%] mx-auto border border-slate-300 print:border-none p-4 sm:p-6 print:p-0">

        {/* Document Header & Metadata Box (Matching Excel) */}
        <div className="mb-4">
          <div className="text-center py-2">
            <h1 className="text-base sm:text-lg font-black tracking-wider text-slate-900 uppercase">
              HSSE RISK REGISTER
            </h1>
          </div>

          {/* Excel-style Metadata Box */}
          <div className="grid grid-cols-2 gap-4 border border-slate-300 bg-slate-50/60 p-3 rounded-lg text-[10px] sm:text-[11px] mb-4">
            <div className="space-y-1">
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Zona:</span>
                <span className="text-slate-900 font-semibold">Zona 7 (Jawa Barat)</span>
              </div>
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Pekerjaan/Proyek:</span>
                <span className="text-slate-900 font-semibold">
                  {selectedLocation && selectedLocation !== "Semua Lokasi (Zona 7)"
                    ? `Operasi & Pemeliharaan - ${selectedLocation} Field`
                    : "[Silakan isi Pekerjaan/Proyek]"}
                </span>
              </div>
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Rutin/Non Rutin:</span>
                <span className="text-slate-900 italic text-slate-500">[Silakan isi Rutin / Non-Rutin]</span>
              </div>
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Lokasi:</span>
                <span className="text-slate-900 font-semibold">
                  {displayLocation}
                </span>
              </div>
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Tanggal Risk Assessment:</span>
                <span className="text-slate-900">{new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Risk Owner:</span>
                <span className="text-slate-900 italic text-slate-500">[Silakan isi Risk Owner]</span>
              </div>
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Risk Coordinator:</span>
                <span className="text-slate-900 italic text-slate-500">[Silakan isi Risk Coordinator]</span>
              </div>
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Fase:</span>
                <span className="text-slate-900 italic text-slate-500">[Silakan isi Fase Proyek/Operasi]</span>
              </div>
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Status:</span>
                <span className="text-slate-900 italic text-slate-500">[Silakan isi Status Register]</span>
              </div>
              <div className="flex">
                <span className="w-36 font-bold text-slate-700">Kontrak Terakhir:</span>
                <span className="text-slate-900">-</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full 100% Excel Master Table Structure */}
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full text-left border-collapse border border-slate-400 text-[8.5px] print-fit-table">
            <thead className="bg-[#1E3A8A] text-white uppercase text-[7.5px] font-bold text-center">
              <tr>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[2%]">No</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[3%]">R-ID</th>
                <th rowSpan={2} className="border border-slate-400 p-1 w-[8.5%] text-left">Aktivitas / Fasilitas</th>
                <th rowSpan={2} className="border border-slate-400 p-1 w-[8%] text-left">Hazard / Threat</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[4.5%]">Impact</th>
                <th rowSpan={2} className="border border-slate-400 p-1 w-[9.5%] text-left">Risk Description</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[3.5%]">Aspek</th>

                {/* Existing Control Multi-col */}
                <th colSpan={2} className="border border-slate-400 p-0.5 w-[14.5%]">Existing Control</th>

                {/* Initial Risk */}
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[1.8%]">L</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[1.8%]">S</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[4.2%]">Initial Risk</th>

                {/* Additional Control Multi-col */}
                <th colSpan={2} className="border border-slate-400 p-0.5 w-[14.5%]">Additional Control</th>

                {/* Residual Risk */}
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[1.8%]">L</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[1.8%]">S</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[4.2%]">Residual Risk</th>

                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[4.5%]">PIC</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[4.5%]">Due Date</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[3.2%]">Status</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[3.8%]">Current</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[5.5%] text-left">Legal / Std</th>
                <th rowSpan={2} className="border border-slate-400 p-0.5 w-[1.7%]">MAH</th>
              </tr>
              <tr className="bg-[#1E40AF]">
                <th className="border border-slate-400 p-0.5 w-[2.2%] text-center">Type</th>
                <th className="border border-slate-400 p-0.5 w-[12.3%] text-left">Description</th>
                <th className="border border-slate-400 p-0.5 w-[2.2%] text-center">Type</th>
                <th className="border border-slate-400 p-0.5 w-[12.3%] text-left">Description</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((item, idx) => {
                const initLevel = getRiskLevel(item.initial_risk_score);
                const resLevel = getRiskLevel(item.residual_risk_score);

                // Prepare 5 hierarchy descriptions
                const exMap = item.existing_controls && Object.keys(item.existing_controls).length > 0
                  ? item.existing_controls
                  : parseControlsString(item.existing_control_desc, item.existing_control_type);

                const addMap = item.additional_controls && Object.keys(item.additional_controls).length > 0
                  ? item.additional_controls
                  : parseControlsString(item.additional_control_desc, item.additional_control_type);

                const hierarchies = CONTROL_HIERARCHY_ORDER; // ["EL", "SUB", "EC", "AC", "APD"]

                return hierarchies.map((hType, subIdx) => {
                  const isFirstRow = subIdx === 0;
                  const exDesc = exMap[hType] || "";
                  const addDesc = addMap[hType] || "";
                  const labelType = hType === "APD" ? "PPE" : hType;

                  return (
                    <tr key={`${item.id}-${hType}`} className="hover:bg-slate-50">
                      {/* Merged Columns (Rendered only on row 1 of 5) */}
                      {isFirstRow && (
                        <>
                          <td rowSpan={5} className="border border-slate-400 p-1 text-center font-mono align-middle">
                            {idx + 1}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 text-center font-mono font-bold align-middle text-[8px]">
                            {item.id}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1.5 align-middle text-slate-900 leading-tight">
                            {item.zone && (
                              <div className="text-[7.5px] text-[#005BAA] font-bold mb-0.5">
                                {item.zone}
                              </div>
                            )}
                            <div className="font-bold">{item.activity}</div>
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1.5 align-middle text-slate-900 font-medium leading-tight">
                            {item.hazard_threat}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 align-middle text-center font-medium">
                            {item.impact_category}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1.5 align-middle text-slate-800 leading-tight">
                            {item.risk_description || "-"}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 align-middle text-center font-medium">
                            {item.aspect_category}
                          </td>
                        </>
                      )}

                      {/* Existing Control Sub-row */}
                      <td className="border border-slate-400 p-0.5 text-center font-bold text-[7.5px]">
                        {labelType}
                      </td>
                      <td className="border border-slate-400 p-1 text-slate-900 text-[8px] leading-tight">
                        {exDesc || "-"}
                      </td>

                      {/* Initial Risk Merged */}
                      {isFirstRow && (
                        <>
                          <td rowSpan={5} className="border border-slate-400 p-0.5 text-center align-middle font-bold">
                            {item.initial_likelihood}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-0.5 text-center align-middle font-bold">
                            {item.initial_severity}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 text-center align-middle font-bold">
                            <div className="text-[9px]">{item.initial_risk_score}</div>
                            <div className="text-[7px] font-semibold uppercase">{initLevel}</div>
                          </td>
                        </>
                      )}

                      {/* Additional Control Sub-row */}
                      <td className="border border-slate-400 p-0.5 text-center font-bold text-[7.5px]">
                        {labelType}
                      </td>
                      <td className="border border-slate-400 p-1 text-slate-900 text-[8px] leading-tight">
                        {addDesc || "-"}
                      </td>

                      {/* Residual Risk Merged */}
                      {isFirstRow && (
                        <>
                          <td rowSpan={5} className="border border-slate-400 p-0.5 text-center align-middle font-bold">
                            {item.residual_likelihood}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-0.5 text-center align-middle font-bold">
                            {item.residual_severity}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 text-center align-middle font-bold">
                            <div className="text-[9px]">{item.residual_risk_score}</div>
                            <div className="text-[7px] font-semibold uppercase">{resLevel}</div>
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 align-middle text-slate-900 leading-tight">
                            {item.pic || "-"}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 align-middle text-center text-slate-900 text-[8px]">
                            {item.due_date || "-"}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 text-center align-middle font-semibold text-slate-900 text-[8px]">
                            {item.status}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 text-center align-middle font-bold text-slate-900">
                            <div className="text-[9px]">{item.residual_risk_score}</div>
                            <div className="text-[7px] font-semibold uppercase">{resLevel}</div>
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 align-middle text-slate-800 text-[8px] leading-tight">
                            {item.legal_standard || "-"}
                          </td>
                          <td rowSpan={5} className="border border-slate-400 p-1 text-center align-middle text-[8px]">
                            Tidak
                          </td>
                        </>
                      )}
                    </tr>
                  );
                });
              })}
            </tbody>
          </table>
        </div>

        {/* Sign-off signatures */}
        <div className="mt-4 grid grid-cols-3 gap-8 text-center text-[9px] print:mt-4 print:break-inside-avoid print:page-break-inside-avoid">
          <div className="flex flex-col items-center">
            <p className="text-slate-600 mb-8 font-medium">Disusun Oleh (Assessor / Officer):</p>
            <div className="w-48 border-b border-slate-700"></div>
            <p className="font-bold text-slate-900 pt-1 text-[9.5px]">HSE Officer</p>
          </div>
          <div className="flex flex-col items-center">
            <p className="text-slate-600 mb-8 font-medium">Ditinjau Oleh (HSE Lead / Spv):</p>
            <div className="w-48 border-b border-slate-700"></div>
            <p className="font-bold text-slate-900 pt-1 text-[9.5px]">HSE Coordinator / Supt</p>
          </div>
          <div className="flex flex-col items-center">
            <p className="text-slate-600 mb-8 font-medium">Disetujui Oleh (Operations Manager):</p>
            <div className="w-48 border-b border-slate-700"></div>
            <p className="font-bold text-slate-900 pt-1 text-[9.5px]">Plant / General Manager</p>
          </div>
        </div>
      </div>
    </div>
  );
};
