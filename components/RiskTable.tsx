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
  ShieldAlert,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { RiskItem, AspectCategory, RiskStatus } from "@/types/risk";
import { UserSession } from "@/types/auth";
import {
  getRiskLevel,
  getRiskColorClass,
  CONTROL_TYPE_SHORT,
  getActiveControlsList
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
  selectedZone: string;
  onSelectZone: (zone: string) => void;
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
  selectedZone,
  onSelectZone,
}) => {
  const zoneFilter = selectedZone;
  const setZoneFilter = onSelectZone;
  const [searchQuery, setSearchQuery] = useState("");
  const [aspectFilter, setAspectFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortField, setSortField] = useState<keyof RiskItem>("id");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  const canApprove = session?.canApprove || session?.role === "Manager HSSE" || session?.role === "Senior Analyst HSSE PMSRM";

  // Preset 4 Fields for PT Pertamina EP Zona 7
  const ZONA_7_FIELDS = [
    "Jatibarang",
    "Subang",
    "Tambun",
    "OGT",
  ];

  // Filtering
  const filteredRisks = useMemo(() => {
    return risks.filter((item) => {
      // 0. Location/Field Filter
      if (zoneFilter !== "ALL") {
        const itemLoc = (item.location || item.zone || "Jatibarang").toLowerCase().trim();
        const targetLoc = zoneFilter.toLowerCase().trim();
        if (!itemLoc.includes(targetLoc) && !targetLoc.includes(itemLoc)) {
          return false;
        }
      }

      // 1. Text Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.activity.toLowerCase().includes(q) ||
          item.hazard_threat.toLowerCase().includes(q) ||
          (item.risk_description && item.risk_description.toLowerCase().includes(q)) ||
          (item.pic && item.pic.toLowerCase().includes(q)) ||
          (item.location && item.location.toLowerCase().includes(q)) ||
          (item.zone && item.zone.toLowerCase().includes(q)) ||
          (item.project_name && item.project_name.toLowerCase().includes(q)) ||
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

      // 4. Score Level Filter
      if (selectedLevelFilter) {
        const score = Number(item.initial_risk_score) || (item.initial_likelihood * item.initial_severity);
        const level = getRiskLevel(score);
        if (level !== selectedLevelFilter) {
          return false;
        }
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
  }, [risks, zoneFilter, searchQuery, aspectFilter, statusFilter, selectedLevelFilter, matrixCellFilter]);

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

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(sortedRisks.length / itemsPerPage));
  const effectivePage = Math.min(currentPage, totalPages);

  const paginatedRisks = useMemo(() => {
    const startIndex = (effectivePage - 1) * itemsPerPage;
    return sortedRisks.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedRisks, effectivePage, itemsPerPage]);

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
        return "bg-emerald-50 text-emerald-800 border-emerald-300";
      case "In Progress":
        return "bg-amber-50 text-amber-800 border-amber-300";
      case "Open":
      default:
        return "bg-red-50 text-red-800 border-red-300";
    }
  };

  const getAspectBadge = (aspect: AspectCategory) => {
    switch (aspect) {
      case "Safety":
        return "bg-rose-50 text-rose-800 border-rose-200";
      case "Health":
        return "bg-sky-50 text-sky-800 border-sky-200";
      case "Environment":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "Security":
        return "bg-indigo-50 text-indigo-800 border-indigo-200";
      case "Social":
        return "bg-violet-50 text-violet-800 border-violet-200";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">

      {/* Table Top Controls & Search Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 space-y-3 bg-slate-50/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Master Data Risk Register
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">
                {sortedRisks.length} dari {risks.length} Data
              </span>
              {canApprove && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 text-emerald-700" />
                  Approval Mode Enabled: {session?.role}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Daftar identifikasi bahaya dan evaluasi efektivitas pengendalian risiko operasional.
            </p>
          </div>

          {/* Active Filter Tags */}
          <div className="flex flex-wrap items-center gap-2">
            {selectedLevelFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-[#005BAA]/10 text-[#005BAA] border border-[#005BAA]/30">
                <span>Filter Level: {selectedLevelFilter}</span>
                <button
                  onClick={onClearLevelFilter}
                  className="hover:text-red-600 font-black ml-1 text-sm"
                >
                  ×
                </button>
              </span>
            )}
            {matrixCellFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">
                <span>
                  Matrix {matrixCellFilter.mode === "initial" ? "Initial" : "Residual"}: L
                  {matrixCellFilter.likelihood} × S{matrixCellFilter.severity}
                </span>
                <button
                  onClick={onClearMatrixFilter}
                  className="hover:text-red-600 font-black ml-1 text-sm"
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
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari aktivitas, bahaya, zona, proyek, PIC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:ring-1 focus:ring-[#005BAA]"
            />
          </div>

          {/* Field Location Filter */}
          <div className="lg:col-span-3">
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:border-[#005BAA] font-medium"
            >
              <option value="ALL">Semua Lokasi (Zona 7)</option>
              {ZONA_7_FIELDS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          {/* Aspect Filter */}
          <div className="lg:col-span-2">
            <select
              value={aspectFilter}
              onChange={(e) => setAspectFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:border-[#005BAA] font-medium"
            >
              <option value="ALL">Semua Aspek</option>
              <option value="Safety">Safety</option>
              <option value="Health">Health</option>
              <option value="Environment">Environment</option>
              <option value="Security">Security</option>
              <option value="Social">Social</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:border-[#005BAA] font-medium"
            >
              <option value="ALL">Semua Status</option>
              <option value="Open">🔴 Open</option>
              <option value="In Progress">🟡 In Progress</option>
              <option value="Closed">🟢 Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto bg-white">
        <table className="w-full text-left text-xs text-slate-700">
          <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
            <tr>
              <th className="py-3 px-3.5 w-14 text-center">NO</th>
              <th className="py-3 px-3.5 min-w-[220px]">Aktivitas & Bahaya</th>
              <th className="py-3 px-3.5 w-28">Aspek / Dampak</th>
              <th className="py-3 px-3.5 min-w-[180px]">Kendali Eksisting</th>
              <th
                onClick={() => handleSort("initial_risk_score")}
                className="py-3 px-3.5 w-28 cursor-pointer hover:text-slate-900 transition"
              >
                <div className="flex items-center gap-1">
                  <span>Initial Risk</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-3.5 min-w-[200px]">Kendali Tambahan (Mitigasi)</th>
              <th
                onClick={() => handleSort("residual_risk_score")}
                className="py-3 px-3.5 w-28 cursor-pointer hover:text-slate-900 transition"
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
          <tbody className="divide-y divide-slate-200">
            {paginatedRisks.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-400">
                  <Layers className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium">Tidak ada data risiko yang cocok dengan kriteria filter.</p>
                </td>
              </tr>
            ) : (
              paginatedRisks.map((item, idx) => {
                const initLevel = getRiskLevel(item.initial_risk_score);
                const initColor = getRiskColorClass(item.initial_risk_score);
                const resLevel = getRiskLevel(item.residual_risk_score);
                const resColor = getRiskColorClass(item.residual_risk_score);
                const itemLocation = item.location || item.zone || "Jatibarang";
                const rowNumber = (effectivePage - 1) * itemsPerPage + idx + 1;

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-blue-50/40 transition-colors group"
                  >
                    {/* Nomor Urut */}
                    <td className="py-3 px-3.5 font-mono text-[11px] font-bold text-slate-500 text-center">
                      {rowNumber}
                    </td>

                    {/* Aktivitas & Bahaya */}
                    <td className="py-3 px-3.5">
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-[#005BAA]/10 text-[#005BAA] border border-[#005BAA]/20">
                          {itemLocation}
                        </span>
                        {item.project_name && (
                          <span className="inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 truncate max-w-[140px]">
                            {item.project_name}
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-slate-900 text-xs line-clamp-2">
                        {item.activity}
                      </div>
                      <div className="text-[11px] text-red-700 mt-0.5 line-clamp-2 font-medium">
                        ⚠️ {item.hazard_threat}
                      </div>
                      {item.risk_description && (
                        <div className="text-[10px] text-slate-500 mt-1 line-clamp-1 italic">
                          Dampak: {item.risk_description}
                        </div>
                      )}
                    </td>

                    {/* Aspek / Dampak */}
                    <td className="py-3 px-3.5 space-y-1">
                      <div>
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${getAspectBadge(item.aspect_category)}`}>
                          {item.aspect_category}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        {item.impact_category}
                      </div>
                    </td>

                    {/* Existing Control (Multi-Hierarchy) */}
                    <td className="py-3 px-3.5">
                      {(() => {
                        const exList = getActiveControlsList(
                          item.existing_controls,
                          item.existing_control_type,
                          item.existing_control_desc
                        );
                        if (exList.length === 0) {
                          return <span className="text-[11px] text-slate-400 italic">-</span>;
                        }
                        return (
                          <div className="space-y-1.5 max-w-xs">
                            {exList.map((c, i) => (
                              <div key={i} className="text-[11px] text-slate-700 leading-snug">
                                <span className="inline-block text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-900 border border-amber-300 mr-1.5">
                                  {c.type}
                                </span>
                                <span className="line-clamp-2">{c.desc}</span>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </td>

                    {/* Initial Risk Score */}
                    <td className="py-3 px-3.5">
                      <div className={`inline-flex flex-col items-center justify-center px-2.5 py-1 rounded-lg border shadow-xs ${initColor.badge}`}>
                        <div className="font-black text-xs">
                          {item.initial_likelihood} × {item.initial_severity} = {item.initial_risk_score}
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider">
                          {initLevel}
                        </span>
                      </div>
                    </td>

                    {/* Additional Control (Multi-Hierarchy) */}
                    <td className="py-3 px-3.5">
                      {(() => {
                        const addList = getActiveControlsList(
                          item.additional_controls,
                          item.additional_control_type,
                          item.additional_control_desc
                        );
                        return (
                          <div className="space-y-1.5 max-w-xs">
                            {addList.length === 0 ? (
                              <span className="text-[11px] text-slate-400 italic">-</span>
                            ) : (
                              addList.map((c, i) => (
                                <div key={i} className="text-[11px] text-slate-700 leading-snug">
                                  <span className="inline-block text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-900 border border-emerald-300 mr-1.5">
                                    {c.type}
                                  </span>
                                  <span className="line-clamp-2">{c.desc}</span>
                                </div>
                              ))
                            )}
                            {item.legal_standard && (
                              <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-200 line-clamp-1 flex items-center gap-1">
                                <BookOpen className="w-2.5 h-2.5 flex-shrink-0 text-slate-400" />
                                <span>{item.legal_standard}</span>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </td>

                    {/* Residual Risk Score */}
                    <td className="py-3 px-3.5">
                      <div className={`inline-flex flex-col items-center justify-center px-2.5 py-1 rounded-lg border shadow-xs ${resColor.badge}`}>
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
                      <div className="font-semibold text-slate-800 text-[11px] flex items-center gap-1">
                        <UserCheck className="w-3 h-3 text-slate-500 flex-shrink-0" />
                        <span className="truncate">{item.pic || "-"}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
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
                      <div className="flex items-center justify-center gap-1">
                        {/* Manager / Senior Analyst Quick-Action Approval Button */}
                        {canApprove && item.status !== "Closed" && (
                          <button
                            onClick={() => onApproveRisk?.(item)}
                            title="Setujui & Verifikasi Tindakan Selesai (Closed)"
                            className="p-1 rounded-lg text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100 transition border border-emerald-300"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                          </button>
                        )}

                        <button
                          onClick={() => onEdit(item)}
                          title="Edit Data Risiko"
                          className="p-1 rounded-lg text-slate-500 hover:text-[#005BAA] hover:bg-blue-50 transition border border-transparent hover:border-blue-200"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onDelete(item)}
                          title="Hapus Data Risiko"
                          className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition border border-transparent hover:border-red-200"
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

      {/* Pagination Footer (Smooth scalability for hundreds/thousands of risks) */}
      {sortedRisks.length > 0 && (
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>Menampilkan</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-white border border-slate-300 rounded-lg px-2 py-1 font-bold text-slate-800 focus:outline-none focus:border-[#005BAA]"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>dari <strong>{sortedRisks.length}</strong> data tersaring (Total: {risks.length})</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={effectivePage <= 1}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer text-slate-700"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-3 py-1 font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg shadow-2xs">
              Halaman {effectivePage} dari {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={effectivePage >= totalPages}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer text-slate-700"
              title="Halaman Selanjutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
