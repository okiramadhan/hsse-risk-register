"use client";

import React, { useState, useEffect } from "react";
import { X, Save, AlertCircle, Sparkles, Check, Info } from "lucide-react";
import {
  AspectCategory,
  ImpactCategory,
  ControlType,
  RiskStatus,
  RiskItem,
  RiskFormData,
  ControlHierarchyMap,
} from "@/types/risk";
import {
  calculateRiskScore,
  getRiskLevel,
  getRiskColorClass,
  CONTROL_TYPE_LABELS,
  LIKELIHOOD_DESCRIPTIONS,
  SEVERITY_DESCRIPTIONS,
  RISK_CATEGORY_DETAILS,
  parseControlsString,
} from "@/lib/riskUtils";

interface RiskModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RiskFormData) => Promise<void>;
  initialData?: RiskItem | null;
}

const DEFAULT_FORM_DATA: RiskFormData = {
  activity: "",
  hazard_threat: "",
  aspect_category: "Safety",
  impact_category: "People",
  risk_description: "",
  existing_control_type: "AC",
  existing_control_desc: "",
  existing_controls: {
    EL: "",
    SUB: "",
    EC: "",
    AC: "",
    APD: "",
  },
  initial_likelihood: 3,
  initial_severity: 3,
  initial_risk_score: 9,
  additional_control_type: "EC",
  additional_control_desc: "",
  additional_controls: {
    EL: "",
    SUB: "",
    EC: "",
    AC: "",
    APD: "",
  },
  residual_likelihood: 2,
  residual_severity: 2,
  residual_risk_score: 4,
  pic: "",
  due_date: "",
  status: "Open",
  legal_standard: "",
};

export const RiskModalForm: React.FC<RiskModalFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) => {
  const [formData, setFormData] = useState<RiskFormData>(DEFAULT_FORM_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<number>(1);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(1);
      if (initialData) {
        // 1. Normalize existing controls map
        let existingControls: ControlHierarchyMap = {
          EL: initialData.existing_controls?.EL || "",
          SUB: initialData.existing_controls?.SUB || "",
          EC: initialData.existing_controls?.EC || "",
          AC: initialData.existing_controls?.AC || "",
          APD: initialData.existing_controls?.APD || "",
        };

        const hasExControls = Object.values(existingControls).some((v) => v && v.trim().length > 0);
        if (!hasExControls && initialData.existing_control_desc) {
          existingControls = parseControlsString(
            initialData.existing_control_desc,
            initialData.existing_control_type
          );
        }

        // 2. Normalize additional controls map
        let additionalControls: ControlHierarchyMap = {
          EL: initialData.additional_controls?.EL || "",
          SUB: initialData.additional_controls?.SUB || "",
          EC: initialData.additional_controls?.EC || "",
          AC: initialData.additional_controls?.AC || "",
          APD: initialData.additional_controls?.APD || "",
        };

        const hasAddControls = Object.values(additionalControls).some((v) => v && v.trim().length > 0);
        if (!hasAddControls && initialData.additional_control_desc) {
          additionalControls = parseControlsString(
            initialData.additional_control_desc,
            initialData.additional_control_type
          );
        }

        setFormData({
          ...initialData,
          existing_controls: existingControls,
          additional_controls: additionalControls,
        });
      } else {
        setFormData(DEFAULT_FORM_DATA);
      }
      setErrorMessage(null);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  // Auto-calculated dynamic values
  const currentInitialScore = calculateRiskScore(formData.initial_likelihood, formData.initial_severity);
  const currentInitialLevel = getRiskLevel(currentInitialScore);
  const initialColors = getRiskColorClass(currentInitialScore);

  const currentResidualScore = calculateRiskScore(formData.residual_likelihood, formData.residual_severity);
  const currentResidualLevel = getRiskLevel(currentResidualScore);
  const residualColors = getRiskColorClass(currentResidualScore);

  const handleChange = (
    field: keyof RiskFormData,
    value: any
  ) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      // Keep calculated scores in sync
      if (field === "initial_likelihood" || field === "initial_severity") {
        const l = field === "initial_likelihood" ? Number(value) : prev.initial_likelihood;
        const s = field === "initial_severity" ? Number(value) : prev.initial_severity;
        next.initial_risk_score = calculateRiskScore(l, s);
      }
      if (field === "residual_likelihood" || field === "residual_severity") {
        const l = field === "residual_likelihood" ? Number(value) : prev.residual_likelihood;
        const s = field === "residual_severity" ? Number(value) : prev.residual_severity;
        next.residual_risk_score = calculateRiskScore(l, s);
      }
      return next;
    });
  };

  const handleControlChange = (
    category: "existing_controls" | "additional_controls",
    type: ControlType,
    text: string
  ) => {
    setFormData((prev) => {
      const currentMap = { ...(prev[category] || {}) };
      currentMap[type] = text;

      // Also update primary legacy fields for backward compatibility
      const activeKeys = (Object.keys(currentMap) as ControlType[]).filter(
        (k) => currentMap[k] && currentMap[k]!.trim().length > 0
      );
      const primaryType = activeKeys[0] || (category === "existing_controls" ? "AC" : "EC");
      const primaryDesc = activeKeys.map((k) => `[${k}] ${currentMap[k]}`).join(" | ");

      return {
        ...prev,
        [category]: currentMap,
        ...(category === "existing_controls"
          ? { existing_control_type: primaryType, existing_control_desc: primaryDesc }
          : { additional_control_type: primaryType, additional_control_desc: primaryDesc }),
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.activity.trim()) {
      setActiveTab(1);
      setErrorMessage("Aktivitas / Kegiatan wajib diisi (Tab 1)");
      return;
    }
    if (!formData.hazard_threat.trim()) {
      setActiveTab(1);
      setErrorMessage("Bahaya & Ancaman (Hazard / Threat) wajib diisi (Tab 1)");
      return;
    }
    if (!formData.pic.trim()) {
      setActiveTab(4);
      setErrorMessage("Penanggung Jawab (PIC) wajib diisi (Tab 4)");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      // Ensure summary strings are synced
      const exMap = formData.existing_controls || {};
      const exActive = (["EL", "SUB", "EC", "AC", "APD"] as ControlType[]).filter((k) => exMap[k]?.trim());
      const exDesc = exActive.map((k) => `[${k}] ${exMap[k]!.trim()}`).join("\n");
      const exPrimary = exActive[0] || formData.existing_control_type || "AC";

      const addMap = formData.additional_controls || {};
      const addActive = (["EL", "SUB", "EC", "AC", "APD"] as ControlType[]).filter((k) => addMap[k]?.trim());
      const addDesc = addActive.map((k) => `[${k}] ${addMap[k]!.trim()}`).join("\n");
      const addPrimary = addActive[0] || formData.additional_control_type || "EC";

      const payload: RiskFormData = {
        ...formData,
        existing_control_type: exPrimary,
        existing_control_desc: exDesc || formData.existing_control_desc || "-",
        additional_control_type: addPrimary,
        additional_control_desc: addDesc || formData.additional_control_desc || "-",
      };

      await onSubmit(payload);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menyimpan data risiko.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const controlHierarchies: {
    type: ControlType;
    code: string;
    title: string;
    placeholder: string;
    badgeColor: string;
  }[] = [
      {
        type: "EL",
        code: "EL",
        title: "Elimination (Eliminasi Bahaya)",
        placeholder: "Menghilangkan sumber bahaya secara total dari proses kerja...",
        badgeColor: "bg-red-500/10 text-red-400 border-red-500/30",
      },
      {
        type: "SUB",
        code: "SUB",
        title: "Substitution (Substitusi Bahan/Proses)",
        placeholder: "Mengganti material/mesin berbahaya dengan alternatif yang lebih aman...",
        badgeColor: "bg-orange-500/10 text-orange-400 border-orange-500/30",
      },
      {
        type: "EC",
        code: "EC",
        title: "Engineering Control (Rekayasa Teknik)",
        placeholder: "Pemasangan exhaust fan, sensor gas, barrier pelindung fisik, interlock...",
        badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/30",
      },
      {
        type: "AC",
        code: "AC",
        title: "Administrative Control (Administrasi & SOP)",
        placeholder: "Izin Kerja (PTW), SOP, JSA, Training K3, Medical Check-Up (MCU), rotasi shift...",
        badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/30",
      },
      {
        type: "APD",
        code: "APD",
        title: "APD / PPE (Alat Pelindung Diri)",
        placeholder: "Coverall tahan api, safety helmet, sepatu safety, safety goggles, masker/respirator...",
        badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
      },
    ];

  const countFilledControls = (controls?: ControlHierarchyMap) => {
    if (!controls) return 0;
    return Object.values(controls).filter((v) => v && v.trim().length > 0).length;
  };

  const tabs = [
    {
      id: 1,
      title: "1. Identifikasi & Bahaya",
      sub: "Aktivitas & Dampak",
      badge: formData.activity ? "✓" : undefined,
    },
    {
      id: 2,
      title: "2. Kendali Eksisting",
      sub: `Skor Awal: ${currentInitialScore}`,
      badge: `${countFilledControls(formData.existing_controls)} Terisi`,
    },
    {
      id: 3,
      title: "3. Kendali Tambahan",
      sub: `Skor Residu: ${currentResidualScore}`,
      badge: `${countFilledControls(formData.additional_controls)} Terisi`,
    },
    {
      id: 4,
      title: "4. PIC & Tata Kelola",
      sub: formData.status,
      badge: formData.pic ? "✓" : undefined,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">

        {/* Modal Header with Pertamina Ribbon */}
        <div className="h-1 w-full bg-gradient-to-r from-[#005BAA] via-[#94C83D] to-[#ED1C24]" />

        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#005BAA]/10 text-[#005BAA] border border-[#005BAA]/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-none">
                {initialData ? "Edit Data Asesmen Risiko" : "Input Formulir Asesmen Risiko Baru"}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                PT Pertamina EP Cepu • Pengelolaan hierarki kendali & kalkulasi matriks risiko operasional
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step / Tab Navigation Bar */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[150px] py-1.5 px-3 rounded-lg text-left transition flex items-center justify-between border text-xs cursor-pointer ${isActive
                  ? "bg-white border-[#005BAA] text-[#005BAA] shadow-xs font-bold ring-1 ring-[#005BAA]/30"
                  : "bg-slate-200/50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80"
                  }`}
              >
                <div className="truncate">
                  <div className="truncate text-[11px] font-bold">{tab.title}</div>
                  <div className="text-[9px] text-slate-500 font-normal">{tab.sub}</div>
                </div>
                {tab.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${isActive ? "bg-[#005BAA]/10 text-[#005BAA]" : "bg-slate-300/80 text-slate-700"
                    }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Body / Tab Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 bg-white">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: Identification & Context */}
          {activeTab === 1 && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">

                {/* Lokasi Lapangan (PT Pertamina EP Zona 7) */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Lokasi Lapangan (Zona 7) <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.location || formData.zone || "Jatibarang"}
                      onChange={(e) => {
                        handleChange("location", e.target.value);
                        handleChange("zone", e.target.value);
                      }}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#005BAA] focus:ring-1 focus:ring-[#005BAA] font-semibold"
                    >
                      <option value="Jatibarang">Jatibarang</option>
                      <option value="Subang">Subang</option>
                      <option value="Tambun">Tambun</option>
                      <option value="OGT">OGT (Offshore Gathering Terminal)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Pekerjaan / Proyek (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Misal: Operasi & Pemeliharaan Produksi"
                      value={formData.project_name || ""}
                      onChange={(e) => handleChange("project_name", e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:ring-1 focus:ring-[#005BAA]"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Aktivitas / Kegiatan / Fasilitas <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Misal: PO Onshore - Kegiatan administrasi rutin / Pengelasan pipa gas"
                    value={formData.activity}
                    onChange={(e) => handleChange("activity", e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:bg-white focus:ring-1 focus:ring-[#005BAA]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Potensi Bahaya & Ancaman (Hazard / Threat) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Misal: H-2.08 Cold and flu viruses / Gas beracun H2S"
                    value={formData.hazard_threat}
                    onChange={(e) => handleChange("hazard_threat", e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:bg-white focus:ring-1 focus:ring-[#005BAA]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kategori Aspek
                    </label>
                    <select
                      value={formData.aspect_category}
                      onChange={(e) => handleChange("aspect_category", e.target.value as AspectCategory)}
                      className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:border-[#005BAA] font-semibold"
                    >
                      <option value="Safety">Safety</option>
                      <option value="Health">Health</option>
                      <option value="Environment">Environment</option>
                      <option value="Security">Security</option>
                      <option value="Social">Social</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kategori Dampak
                    </label>
                    <select
                      value={formData.impact_category}
                      onChange={(e) => handleChange("impact_category", e.target.value as ImpactCategory)}
                      className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:border-[#005BAA] font-semibold"
                    >
                      <option value="People">People (Manusia)</option>
                      <option value="Environment">Environment (Lingkungan)</option>
                      <option value="Asset">Asset (Peralatan/Fasilitas)</option>
                      <option value="Reputation">Reputation (Citra Publik)</option>
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Uraian Risiko & Konsekuensi (Event & Consequence)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Uraikan skenario terburuk jika bahaya terjadi (misal: Microorganisme dalam ruangan menyebabkan airborne disease)"
                    value={formData.risk_description}
                    onChange={(e) => handleChange("risk_description", e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:bg-white focus:ring-1 focus:ring-[#005BAA]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Existing Controls & Initial Risk */}
          {activeTab === 2 && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wide">
                  Hierarki Pengendalian yang Sudah Ada (Existing Controls)
                </span>
                <span className="text-[10px] text-slate-500 font-medium">Isi satu atau lebih level hierarki yang berlaku</span>
              </div>

              {/* 5 Compact Hierarchy Rows */}
              <div className="space-y-2">
                {controlHierarchies.map((h) => {
                  const val = formData.existing_controls?.[h.type] || "";
                  return (
                    <div key={`ex-${h.type}`} className="flex items-center gap-2 bg-slate-50 p-1.5 px-2.5 rounded-lg border border-slate-200">
                      <div className="w-28 flex-shrink-0 flex items-center gap-1.5">
                        <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold border ${h.badgeColor}`}>
                          {h.code}
                        </span>
                        <span className="text-xs font-bold text-slate-700 truncate">
                          {h.type === "APD" ? "APD / PPE" : h.type}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => handleControlChange("existing_controls", h.type, e.target.value)}
                        placeholder={h.placeholder}
                        className="flex-1 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:ring-1 focus:ring-[#005BAA]"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Initial Risk Scoring Box */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Likelihood Awal (L: 1-5)
                  </label>
                  <select
                    value={formData.initial_likelihood}
                    onChange={(e) => handleChange("initial_likelihood", Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#005BAA] font-semibold"
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num}>
                        {num} - {LIKELIHOOD_DESCRIPTIONS[num].title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Severity Awal (S: 1-5)
                  </label>
                  <select
                    value={formData.initial_severity}
                    onChange={(e) => handleChange("initial_severity", Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#005BAA] font-semibold"
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num}>
                        {num} - {SEVERITY_DESCRIPTIONS[num].title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col justify-center bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-bold">Skor Awal:</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold border ${initialColors.badge}`}>
                      {RISK_CATEGORY_DETAILS[currentInitialLevel]?.category}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-base font-black text-slate-900">
                      {formData.initial_likelihood} × {formData.initial_severity} = {currentInitialScore}
                    </span>
                    <span className={`text-xs font-bold ${initialColors.text}`}>
                      {currentInitialLevel}
                    </span>
                  </div>
                  <div className="text-[9.5px] text-slate-500 truncate mt-1">
                    Approval: <strong className="text-slate-800">{RISK_CATEGORY_DETAILS[currentInitialLevel]?.approval}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Additional Controls & Residual Risk */}
          {activeTab === 3 && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                  Rencana Tindakan Pengendalian Tambahan (Mitigasi)
                </span>
                <span className="text-[10px] text-slate-500 font-medium">Isi hierarki tindakan untuk menurunkan risiko</span>
              </div>

              {/* 5 Compact Hierarchy Rows */}
              <div className="space-y-2">
                {controlHierarchies.map((h) => {
                  const val = formData.additional_controls?.[h.type] || "";
                  return (
                    <div key={`add-${h.type}`} className="flex items-center gap-2 bg-slate-50 p-1.5 px-2.5 rounded-lg border border-slate-200">
                      <div className="w-28 flex-shrink-0 flex items-center gap-1.5">
                        <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold border ${h.badgeColor}`}>
                          {h.code}
                        </span>
                        <span className="text-xs font-bold text-slate-700 truncate">
                          {h.type === "APD" ? "APD / PPE" : h.type}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => handleControlChange("additional_controls", h.type, e.target.value)}
                        placeholder={`Rencana ${h.title}...`}
                        className="flex-1 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:ring-1 focus:ring-[#005BAA]"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Residual Risk Scoring Box */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Likelihood Residu (L: 1-5)
                  </label>
                  <select
                    value={formData.residual_likelihood}
                    onChange={(e) => handleChange("residual_likelihood", Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#005BAA] font-semibold"
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num}>
                        {num} - {LIKELIHOOD_DESCRIPTIONS[num].title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Severity Residu (S: 1-5)
                  </label>
                  <select
                    value={formData.residual_severity}
                    onChange={(e) => handleChange("residual_severity", Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#005BAA] font-semibold"
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num}>
                        {num} - {SEVERITY_DESCRIPTIONS[num].title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col justify-center bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-bold">Skor Residu:</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold border ${residualColors.badge}`}>
                      {RISK_CATEGORY_DETAILS[currentResidualLevel]?.category}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-base font-black text-slate-900">
                      {formData.residual_likelihood} × {formData.residual_severity} = {currentResidualScore}
                    </span>
                    <span className={`text-xs font-bold ${residualColors.text}`}>
                      {currentResidualLevel}
                    </span>
                  </div>
                  <div className="text-[9.5px] text-slate-500 truncate mt-1">
                    Status: <strong className="text-emerald-700">{RISK_CATEGORY_DETAILS[currentResidualLevel]?.acceptance.split("(")[0]}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PIC, Action Status & Legal */}
          {activeTab === 4 && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    PIC (Penanggung Jawab) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nama & Jabatan PIC"
                    value={formData.pic}
                    onChange={(e) => handleChange("pic", e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:bg-white focus:ring-1 focus:ring-[#005BAA]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => handleChange("due_date", e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#005BAA]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status Tindakan
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange("status", e.target.value as RiskStatus)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:border-[#005BAA] font-semibold"
                  >
                    <option value="Open">🔴 Open (Belum Selesai)</option>
                    <option value="In Progress">🟡 In Progress (Sedang Dikerjakan)</option>
                    <option value="Closed">🟢 Closed (Selesai & Terverifikasi)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Standar Legal / Regulasi Acuan
                  </label>
                  <input
                    type="text"
                    placeholder="Permenaker / UU / ISO 45001"
                    value={formData.legal_standard}
                    onChange={(e) => handleChange("legal_standard", e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#005BAA] focus:bg-white focus:ring-1 focus:ring-[#005BAA]"
                  />
                </div>
              </div>

              {/* Summary Review Card */}
              <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5 text-slate-700">
                <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Ringkasan Penilaian Risiko:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Aktivitas:</span>
                    <strong className="text-slate-900 truncate block">{formData.activity || "-"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Skor Awal:</span>
                    <strong className={initialColors.text}>{currentInitialScore} ({currentInitialLevel})</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Skor Residu:</span>
                    <strong className={residualColors.text}>{currentResidualScore} ({currentResidualLevel})</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Persetujuan:</span>
                    <strong className="text-slate-900 truncate block">{RISK_CATEGORY_DETAILS[currentResidualLevel]?.approval}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Footer Actions with Stepper Buttons */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div>
            {activeTab > 1 ? (
              <button
                type="button"
                onClick={() => setActiveTab((prev) => Math.max(prev - 1, 1))}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 transition cursor-pointer"
              >
                ← Sebelumnya
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition cursor-pointer"
              >
                Batal
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeTab < 4 ? (
              <button
                type="button"
                onClick={() => setActiveTab((prev) => Math.min(prev + 1, 4))}
                className="px-4 py-1.5 text-xs font-bold rounded-lg bg-blue-50 hover:bg-blue-100 text-[#005BAA] border border-blue-300 transition cursor-pointer"
              >
                Selanjutnya →
              </button>
            ) : null}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 px-5 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-[#005BAA] to-[#0284C7] hover:from-[#004C8C] hover:to-[#0369A1] text-white transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Menyimpan..." : initialData ? "Update Asesmen" : "Simpan Asesmen"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
