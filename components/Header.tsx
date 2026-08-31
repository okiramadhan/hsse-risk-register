"use client";

import React from "react";
import { ShieldCheck, Plus, FileSpreadsheet, Printer, LogOut } from "lucide-react";
import { UserSession } from "@/types/auth";

interface HeaderProps {
  onOpenCreateModal: () => void;
  onExportExcel: () => void;
  onPrint: () => void;
  totalRisks: number;
  session: UserSession | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenCreateModal,
  onExportExcel,
  onPrint,
  session,
  onLogout,
}) => {
  const isManager = session?.role === "Manager";

  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-30 shadow-sm relative">
      {/* Pertamina Tricolor Accent Top Stripe */}
      <div className="h-1 w-full bg-gradient-to-r from-[#005BAA] via-[#94C83D] to-[#ED1C24]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left: Branding */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#005BAA] rounded-xl shadow-md shadow-blue-500/20 flex-shrink-0">
            <ShieldCheck className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                HSSE Risk Register
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#005BAA]/10 text-[#005BAA] border border-[#005BAA]/20">
                HIRADC
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block font-medium">
              Hazard Identification, Risk Assessment & Determining Control
            </p>
          </div>
        </div>

        {/* Right: Actions & User Info */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Action buttons */}
          <button
            onClick={onPrint}
            title="Pratinjau Cetak Dokumen"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-300 transition"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden md:inline">Print View</span>
          </button>

          <button
            onClick={onExportExcel}
            title="Download Format Excel (.xlsx)"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden md:inline">Export Excel</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-[#005BAA] to-[#0284C7] hover:from-[#004C8C] hover:to-[#0369A1] text-white transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Tambah Risiko</span>
          </button>

          {/* User Session profile pill */}
          {session && (
            <div className="flex items-center pl-2 ml-1 border-l border-slate-200 gap-2">
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-xs font-bold text-slate-800 leading-tight">{session.name}</span>
                <span className="text-[10px] text-slate-500 font-semibold">
                  {isManager ? "HSSE Manager" : "HSSE Staff"}
                </span>
              </div>

              <div
                title={`${session.name} (${session.role})`}
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                  isManager
                    ? "bg-amber-500/10 border-amber-500/40 text-amber-700"
                    : "bg-[#005BAA]/10 border-[#005BAA]/30 text-[#005BAA]"
                }`}
              >
                {session.name.charAt(0)}
              </div>

              {/* Logout Button */}
              <button
                onClick={onLogout}
                title="Keluar / Logout"
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
