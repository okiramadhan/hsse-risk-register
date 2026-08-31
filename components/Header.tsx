"use client";

import React from "react";
import { ShieldCheck, Plus, FileSpreadsheet, Printer, Database, LogOut, UserCheck, ShieldAlert } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase";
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
  totalRisks,
  session,
  onLogout,
}) => {
  const isManager = session?.role === "Manager";

  return (
    <header className="bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left: Branding */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-500 rounded-xl shadow-md shadow-emerald-500/20 flex-shrink-0">
            <ShieldCheck className="w-5 h-5 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white">
                HSSE Risk Register
              </h1>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                HIRADC
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Hazard Identification, Risk Assessment & Determining Control
            </p>
          </div>
        </div>

        {/* Right: Actions & User Info in 1 single horizontal row */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Action buttons */}
          <button
            onClick={onPrint}
            title="Pratinjau Cetak Dokumen"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Print View</span>
          </button>

          <button
            onClick={onExportExcel}
            title="Download Format Excel (.xlsx)"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-emerald-950/80 text-emerald-400 border border-emerald-800/50 hover:border-emerald-700 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">Export Excel</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Tambah Risiko</span>
          </button>

          {/* User Session profile pill */}
          {session && (
            <div className="flex items-center pl-2 ml-1 border-l border-slate-800 gap-2">
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-xs font-bold text-slate-200 leading-tight">{session.name}</span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {isManager ? "HSSE Manager" : "HSSE Staff"}
                </span>
              </div>

              <div
                title={`${session.name} (${session.role})`}
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                  isManager
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                    : "bg-sky-500/10 border-sky-500/30 text-sky-400"
                }`}
              >
                {session.name.charAt(0)}
              </div>

              {/* Logout Button */}
              <button
                onClick={onLogout}
                title="Keluar / Logout"
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40 transition"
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
