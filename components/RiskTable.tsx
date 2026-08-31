"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Filter,
  Edit2,
  Trash2,
  ArrowUpDown,
  Shield,
  Clock,
  UserCheck,
  BookOpen,
  ChevronDown,
  Layers,
  CheckCircle2,
  ShieldAlert
} from "lucide-react";
import { RiskItem, AspectCategory, RiskStatus } from "@/types/risk";
import { UserSession } from "@/types/auth";
import {
  getRiskLevel,
  getRiskColorClass,
  CONTROL_TYPE_SHORT
} from "@/lib/riskUtils";

interface RiskTableProps {
  risks: RiskItem[];
  session: UserSession | null;
  onEdit: (item: RiskItem) => void;
  onDelete: (item: RiskItem) => void;
  onApproveRisk?: (item: RiskItem) => void;
  selectedLevelFilter: string | null;
  onClearLevelFilter: () => void;
  matrixCellFilter: { likelihood: number; severity: number; mode: "initial" | "residual" } | null;
  onClearMatrixFilter: () => void;
}

export const RiskTable: React.FC<RiskTableProps> = ({
  risks,
  session,
  onEdit,
  onDelete,
  onApproveRisk,
  selectedLevelFilter,
  onClearLevelFilter,
  matrixCellFilter,
  onClearMatrixFilter,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [aspectFilter, setAspectFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortField, setSortField] = useState<keyof RiskItem>("initial_risk_score");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const isManager = session?.role === "Manager";

  // Filtering
  const filteredRisks = useMemo(() => {
    return risks.filter((item) => {
      // 1. Text Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.activity.toLowerCase().includes(q) ||
          item.hazard_threat.toLowerCase().includes(q) ||
          (item.risk_description && item.risk_description.toLowerCase().includes(q)) ||
          (item.pic && item.pic.toLowerCase().includes(q)) ||
          (item.legal_standard && item.legal_standard.toLowerCase().includes(q)) ||
          String(item.id).toLowerCase().includes(q);
        if (!matches) return false;
      }

      // 2. Aspect Filter
      if (aspectFilter !== "ALL" && item.aspect_category !== aspectFilter) {
        return false;
      }

      // 3. Status Filter
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }

      // 4. Level Filter (from KPI cards)
      if (selectedLevelFilter) {
        const level = getRiskLevel(item.initial_risk_score);
        if (level !== selectedLevelFilter) return false;
      }

      // 5. Matrix Cell Filter (from 5x5 heatmap click)
      if (matrixCellFilter) {
        const l = matrixCellFilter.mode === "initial" ? item.initial_likelihood : item.residual_likelihood;
        const s = matrixCellFilter.mode === "initial" ? item.initial_severity : item.residual_severity;
        if (l !== matrixCellFilter.likelihood || s !== matrixCellFilter.severity) {
          return false;
        }
      }

      return true;
    });
  }, [risks, searchQuery, aspectFilter, statusFilter, selectedLevelFilter, matrixCellFilter]);

  // Sorting
  const sortedRisks = useMemo(() => {
    return [...filteredRisks].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === "string") {
        return sortDirection === "asc"
          ? (aVal as string).localeCompare(bVal as string)
          : (bVal as string).localeCompare(aVal as string);
      }

      aVal = Number(aVal) || 0;
      bVal = Number(bVal) || 0;
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [filteredRisks, sortField, sortDirection]);

  const handleSort = (field: keyof RiskItem) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const getStatusBadge = (status: RiskStatus) => {
    switch (status) {
      case "Closed":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "In Progress":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "Open":
      default:
        return "bg-red-500/10 text-red-400 border-red-500/20";
    }
  };

  const getAspectBadge = (aspect: AspectCategory) => {
    switch (aspect) {
      case "Safety":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "Health":
        return "bg-sky-500/10 text-sky-400 border-sky-500/20";
      case "Environment":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "Security":
        return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      case "Social":
        return "bg-violet-500/10 text-violet-400 border-violet-500/20";
      default:
        return "bg-slate-800 text-slate-300";
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
      
      {/* Table Top Controls & Search Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">
                Master Data Risk Register (HIRADC)
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-normal">
                {sortedRisks.length} dari {risks.length} Data
              </span>
              {isManager && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" />
                  Manager Mode: Approval Actions Enabled
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Daftar identifikasi bahaya dan evaluasi efektivitas pengendalian risiko operasional.
            </p>
          </div>

          {/* Active Filter Tags */}
          <div className="flex flex-wrap items-center gap-2">
            {selectedLevelFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700">
                <span>Filter Level: {selectedLevelFilter}</span>
                <button
                  onClick={onClearLevelFilter}
                  className="hover:text-red-400 font-bold ml-1"
                >
                  ×
                </button>
              </span>
            )}
            {matrixCellFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800 text-emerald-300 border border-emerald-500/30">
                <span>
                  Matrix {matrixCellFilter.mode === "initial" ? "Initial" : "Residual"}: L
                  {matrixCellFilter.likelihood} × S{matrixCellFilter.severity}
                </span>
                <button
                  onClick={onClearMatrixFilter}
                  className="hover:text-red-400 font-bold ml-1"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Filter Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-2">
          {/* Search Box */}
          <div className="lg:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari aktivitas, potensi bahaya, PIC, regulasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Aspect Filter */}
          <div className="lg:col-span-3">
            <select
              value={aspectFilter}
              onChange={(e) => setAspectFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">Semua Kategori Aspek (HSSE)</option>
              <option value="Safety">Safety</option>
              <option value="Health">Health</option>
              <option value="Environment">Environment</option>
              <option value="Security">Security</option>
              <option value="Social">Social</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">Semua Status Tindakan</option>
              <option value="Open">🔴 Open</option>
              <option value="In Progress">🟡 In Progress</option>
              <option value="Closed">🟢 Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[10px] font-semibold border-b border-slate-800">
            <tr>
              <th className="py-3 px-3.5 w-16">ID</th>
              <th className="py-3 px-3.5 min-w-[220px]">Aktivitas & Bahaya</th>
              <th className="py-3 px-3.5 w-28">Aspek / Dampak</th>
              <th className="py-3 px-3.5 min-w-[180px]">Kendali Eksisting</th>
              <th
                onClick={() => handleSort("initial_risk_score")}
                className="py-3 px-3.5 w-28 cursor-pointer hover:text-white transition"
              >
                <div className="flex items-center gap-1">
                  <span>Initial Risk</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-3.5 min-w-[200px]">Kendali Tambahan (Mitigasi)</th>
              <th
                onClick={() => handleSort("residual_risk_score")}
                className="py-3 px-3.5 w-28 cursor-pointer hover:text-white transition"
              >
                <div className="flex items-center gap-1">
                  <span>Residual Risk</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-3.5 min-w-[140px]">PIC & Due Date</th>
              <th className="py-3 px-3.5 w-24 text-center">Status</th>
              <th className="py-3 px-3.5 w-28 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {sortedRisks.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-500">
                  <Layers className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium">Tidak ada data risiko yang cocok dengan kriteria filter.</p>
                </td>
              </tr>
            ) : (
              sortedRisks.map((item) => {
                const initLevel = getRiskLevel(item.initial_risk_score);
                const initColor = getRiskColorClass(item.initial_risk_score);
                const resLevel = getRiskLevel(item.residual_risk_score);
                const resColor = getRiskColorClass(item.residual_risk_score);

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-800/40 transition-colors group"
                  >
                    {/* ID */}
                    <td className="py-3 px-3.5 font-mono text-[11px] font-semibold text-slate-400">
                      {String(item.id)}
                    </td>

                    {/* Aktivitas & Bahaya */}
                    <td className="py-3 px-3.5">
                      <div className="font-semibold text-slate-100 text-xs line-clamp-2">
                        {item.activity}
                      </div>
                      <div className="text-[11px] text-red-300/90 mt-0.5 line-clamp-2 font-medium">
                        ⚠️ {item.hazard_threat}
                      </div>
                      {item.risk_description && (
                        <div className="text-[10px] text-slate-400 mt-1 line-clamp-1 italic">
                          Dampak: {item.risk_description}
                        </div>
                      )}
                    </td>

                    {/* Aspek / Dampak */}
                    <td className="py-3 px-3.5 space-y-1">
                      <div>
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getAspectBadge(item.aspect_category)}`}>
                          {item.aspect_category}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {item.impact_category}
                      </div>
                    </td>

                    {/* Existing Control */}
                    <td className="py-3 px-3.5">
                      <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 mb-1">
                        {CONTROL_TYPE_SHORT[item.existing_control_type] || item.existing_control_type}
                      </span>
                      <p className="text-[11px] text-slate-300 line-clamp-2">
                        {item.existing_control_desc || "-"}
                      </p>
                    </td>

                    {/* Initial Risk Score */}
                    <td className="py-3 px-3.5">
                      <div className={`inline-flex flex-col items-center justify-center px-2.5 py-1 rounded-lg border ${initColor.badge}`}>
                        <div className="font-black text-xs">
                          {item.initial_likelihood} × {item.initial_severity} = {item.initial_risk_score}
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider">
                          {initLevel}
                        </span>
                      </div>
                    </td>

                    {/* Additional Control */}
                    <td className="py-3 px-3.5">
                      <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-700/60 mb-1">
                        {CONTROL_TYPE_SHORT[item.additional_control_type] || item.additional_control_type}
                      </span>
                      <p className="text-[11px] text-slate-300 line-clamp-2">
                        {item.additional_control_desc || "-"}
                      </p>
                      {item.legal_standard && (
                        <div className="text-[10px] text-slate-400 mt-1 line-clamp-1 flex items-center gap-1">
                          <BookOpen className="w-2.5 h-2.5 flex-shrink-0" />
                          <span>{item.legal_standard}</span>
                        </div>
                      )}
                    </td>

                    {/* Residual Risk Score */}
                    <td className="py-3 px-3.5">
                      <div className={`inline-flex flex-col items-center justify-center px-2.5 py-1 rounded-lg border ${resColor.badge}`}>
                        <div className="font-black text-xs">
                          {item.residual_likelihood} × {item.residual_severity} = {item.residual_risk_score}
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider">
                          {resLevel}
                        </span>
                      </div>
                    </td>

                    {/* PIC & Due Date */}
                    <td className="py-3 px-3.5">
                      <div className="font-medium text-slate-200 text-[11px] flex items-center gap-1">
                        <UserCheck className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{item.pic || "-"}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5 flex-shrink-0" />
                        <span>{item.due_date || "-"}</span>
                      </div>
                    </td>

                    {/* Action Status */}
                    <td className="py-3 px-3.5 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(item.status)}`}>
                        {item.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {/* Manager-only Quick Approve / Close button */}
                        {isManager && item.status !== "Closed" && (
                          <button
                            onClick={() => onApproveRisk?.(item)}
                            title="Manager: Approve & Close Risk Mitigasi"
                            className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition shadow-sm"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={() => onEdit(item)}
                          title="Edit Risk"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700/60"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          onClick={() => onDelete(item)}
                          title="Delete Risk"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950/80 text-slate-300 hover:text-red-400 transition border border-slate-700/60 hover:border-red-800/60"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
