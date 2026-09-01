"use client";

import React from "react";
import { RiskItem } from "@/types/risk";
import { getRiskLevel, CONTROL_TYPE_SHORT, getActiveControlsList } from "@/lib/riskUtils";
import { ShieldCheck, Printer, ArrowLeft } from "lucide-react";

interface PrintReportViewProps {
  risks: RiskItem[];
  onBack: () => void;
}

export const PrintReportView: React.FC<PrintReportViewProps> = ({ risks, onBack }) => {
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 p-6 print:p-0">
      {/* Non-print control bar */}
      <div className="max-w-7xl mx-auto mb-6 flex items-center justify-between print:hidden bg-slate-900 text-white p-4 rounded-xl shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dashboard</span>
          </button>
          <span className="text-xs text-slate-300">
            Pratinjau Cetak HSSE Risk Register (Format Kertas Landscape A4 disarankan)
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
      <div className="max-w-7xl mx-auto border border-slate-300 print:border-none p-6 print:p-0">
        
        {/* Header Document */}
        <div className="border-b-2 border-slate-900 pb-4 mb-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-10 h-10 text-[#005BAA]" />
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 uppercase">
                HSSE RISK REGISTER REPORT
              </h1>
              <p className="text-xs text-slate-600 font-medium">
                Hazard Identification, Risk Assessment & Determining Control
              </p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div><strong>Tanggal Cetak:</strong> {new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}</div>
            <div><strong>Total Item Risiko:</strong> {risks.length}</div>
            <div><strong>Status Dokumen:</strong> Approved & Controlled</div>
          </div>
        </div>

        {/* Printable Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse border border-slate-400 text-[10px]">
            <thead className="bg-slate-100 uppercase tracking-wider text-[9px] font-bold border-b border-slate-400">
              <tr>
                <th className="border border-slate-400 p-1.5 w-10">No</th>
                <th className="border border-slate-400 p-1.5">Aktivitas</th>
                <th className="border border-slate-400 p-1.5">Bahaya (Hazard)</th>
                <th className="border border-slate-400 p-1.5">Aspek</th>
                <th className="border border-slate-400 p-1.5">Dampak</th>
                <th className="border border-slate-400 p-1.5">Kendali Eksisting</th>
                <th className="border border-slate-400 p-1 text-center w-12">Initial (L×S)</th>
                <th className="border border-slate-400 p-1.5">Kendali Tambahan (Mitigasi)</th>
                <th className="border border-slate-400 p-1 text-center w-12">Residual (L×S)</th>
                <th className="border border-slate-400 p-1.5">PIC</th>
                <th className="border border-slate-400 p-1.5">Due Date</th>
                <th className="border border-slate-400 p-1 text-center w-14">Status</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((item, idx) => (
                <tr key={item.id} className="odd:bg-white even:bg-slate-50">
                  <td className="border border-slate-400 p-1.5 text-center font-mono">{idx + 1}</td>
                  <td className="border border-slate-400 p-1.5 font-semibold">{item.activity}</td>
                  <td className="border border-slate-400 p-1.5">{item.hazard_threat}</td>
                  <td className="border border-slate-400 p-1.5">{item.aspect_category}</td>
                  <td className="border border-slate-400 p-1.5">{item.risk_description || item.impact_category}</td>
                  <td className="border border-slate-400 p-1.5 text-xs">
                    {(() => {
                      const list = getActiveControlsList(
                        item.existing_controls,
                        item.existing_control_type,
                        item.existing_control_desc
                      );
                      if (list.length === 0) return "-";
                      return (
                        <div className="space-y-1">
                          {list.map((c, i) => (
                            <div key={i}>
                              <strong>[{c.type}]</strong> {c.desc}
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </td>
                  <td className="border border-slate-400 p-1 text-center font-bold">
                    {item.initial_likelihood}×{item.initial_severity}={item.initial_risk_score}
                    <div className="text-[8px] uppercase">{getRiskLevel(item.initial_risk_score)}</div>
                  </td>
                  <td className="border border-slate-400 p-1.5 text-xs">
                    {(() => {
                      const list = getActiveControlsList(
                        item.additional_controls,
                        item.additional_control_type,
                        item.additional_control_desc
                      );
                      if (list.length === 0) return "-";
                      return (
                        <div className="space-y-1">
                          {list.map((c, i) => (
                            <div key={i}>
                              <strong>[{c.type}]</strong> {c.desc}
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </td>
                  <td className="border border-slate-400 p-1 text-center font-bold">
                    {item.residual_likelihood}×{item.residual_severity}={item.residual_risk_score}
                    <div className="text-[8px] uppercase">{getRiskLevel(item.residual_risk_score)}</div>
                  </td>
                  <td className="border border-slate-400 p-1.5">{item.pic}</td>
                  <td className="border border-slate-400 p-1.5">{item.due_date}</td>
                  <td className="border border-slate-400 p-1 text-center font-semibold">{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sign-off signatures */}
        <div className="mt-8 grid grid-cols-3 gap-6 text-center text-xs print:mt-12">
          <div>
            <p className="text-slate-600 mb-14">Disusun Oleh (Assessor / Officer):</p>
            <p className="font-bold border-t border-slate-400 pt-1">HSE Officer</p>
          </div>
          <div>
            <p className="text-slate-600 mb-14">Ditinjau Oleh (HSE Lead / Spv):</p>
            <p className="font-bold border-t border-slate-400 pt-1">HSE Coordinator / Supt</p>
          </div>
          <div>
            <p className="text-slate-600 mb-14">Disetujui Oleh (Operations Manager):</p>
            <p className="font-bold border-t border-slate-400 pt-1">Plant / General Manager</p>
          </div>
        </div>
      </div>
    </div>
  );
};
