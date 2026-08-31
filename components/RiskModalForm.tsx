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
} from "@/types/risk";
import {
  calculateRiskScore,
  getRiskLevel,
  getRiskColorClass,
  CONTROL_TYPE_LABELS,
  LIKELIHOOD_DESCRIPTIONS,
  SEVERITY_DESCRIPTIONS,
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
  initial_likelihood: 3,
  initial_severity: 3,
  initial_risk_score: 9,
  additional_control_type: "EC",
  additional_control_desc: "",
  residual_likelihood: 2,
  residual_severity: 2,
  residual_risk_score: 4,
  pic: "",
  due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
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

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
      });
    } else {
      setFormData(DEFAULT_FORM_DATA);
    }
    setErrorMessage(null);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.activity.trim()) {
      setErrorMessage("Aktivitas / Kegiatan wajib diisi");
      return;
    }
    if (!formData.hazard_threat.trim()) {
      setErrorMessage("Bahaya & Ancaman (Hazard / Threat) wajib diisi");
      return;
    }
    if (!formData.pic.trim()) {
      setErrorMessage("Penanggung Jawab (PIC) wajib diisi");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      await onSubmit({
        ...formData,
        initial_risk_score: currentInitialScore,
        residual_risk_score: currentResidualScore,
      });
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menyimpan data risiko");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-800/80 border-b border-slate-700/80 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              {initialData ? "Edit Data Asesmen HIRADC" : "Input Formulir Asesmen HIRADC Baru"}
            </h3>
            <p className="text-xs text-slate-400">
              Isi parameter identifikasi bahaya, penilaian risiko awal, kendali tambahan, dan risiko residu.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorMessage && (
            <div className="p-3.5 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section 1: Konteks & Identifikasi Bahaya */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
              <span>1. Identifikasi Bahaya & Aspek HSSE</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Aktivitas / Task / Pekerjaan <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pengelasan pipa transfer minyak di area confined space"
                  value={formData.activity}
                  onChange={(e) => handleChange("activity", e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Bahaya / Ancaman (Hazard / Threat) <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Gas mudah terbakar & kekurangan oksigen"
                  value={formData.hazard_threat}
                  onChange={(e) => handleChange("hazard_threat", e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Kategori Aspek
                  </label>
                  <select
                    value={formData.aspect_category}
                    onChange={(e) => handleChange("aspect_category", e.target.value as AspectCategory)}
                    className="w-full px-3 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Safety">Safety (K3 Keselamatan)</option>
                    <option value="Health">Health (Kesehatan Kerja)</option>
                    <option value="Security">Security (Keamanan)</option>
                    <option value="Environment">Environment (Lingkungan)</option>
                    <option value="Social">Social (Sosial/Masyarakat)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Kategori Dampak
                  </label>
                  <select
                    value={formData.impact_category}
                    onChange={(e) => handleChange("impact_category", e.target.value as ImpactCategory)}
                    className="w-full px-3 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="People">People (Manusia)</option>
                    <option value="Environment">Environment (Lingkungan)</option>
                    <option value="Asset">Asset (Aset Fasilitas)</option>
                    <option value="Reputation">Reputation (Citra/Hukum)</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Deskripsi Konsekuensi / Risiko (Risk Event)
                </label>
                <textarea
                  rows={2}
                  placeholder="Uraikan skenario terburuk jika bahaya terjadi (misal: Ledakan, luka bakar tingkat 3, atau fatalitas)"
                  value={formData.risk_description}
                  onChange={(e) => handleChange("risk_description", e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Existing Controls & Initial Risk */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center justify-between">
              <span>2. Pengendalian Eksisting & Penilaian Risiko Awal (Initial Risk)</span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${initialColors.badge}`}>
                Initial: Score {currentInitialScore} ({currentInitialLevel})
              </span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Hierarki Kendali Eksisting
                </label>
                <select
                  value={formData.existing_control_type}
                  onChange={(e) => handleChange("existing_control_type", e.target.value as ControlType)}
                  className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  {Object.entries(CONTROL_TYPE_LABELS).map(([code, label]) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Uraian Pengendalian yang Sudah Ada
                </label>
                <input
                  type="text"
                  placeholder="Misal: Prosedur PTW standar, briefing harian, helm & safety shoes"
                  value={formData.existing_control_desc}
                  onChange={(e) => handleChange("existing_control_desc", e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Likelihood & Severity Initial */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Likelihood Awal (L: 1-5)
                </label>
                <select
                  value={formData.initial_likelihood}
                  onChange={(e) => handleChange("initial_likelihood", Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-500 font-medium"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {LIKELIHOOD_DESCRIPTIONS[num].title}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  {LIKELIHOOD_DESCRIPTIONS[formData.initial_likelihood]?.desc}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Severity Awal (S: 1-5)
                </label>
                <select
                  value={formData.initial_severity}
                  onChange={(e) => handleChange("initial_severity", Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-500 font-medium"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {SEVERITY_DESCRIPTIONS[num].title}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  {SEVERITY_DESCRIPTIONS[formData.initial_severity]?.desc}
                </p>
              </div>

              {/* Dynamic Initial Score Badge */}
              <div className="flex flex-col justify-center items-center bg-slate-900/90 rounded-lg border border-slate-800 p-2">
                <span className="text-[11px] text-slate-400 font-medium">Kalkulasi Skor Awal:</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xl font-black text-white">
                    {formData.initial_likelihood} × {formData.initial_severity} = {currentInitialScore}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded font-bold border ${initialColors.badge}`}>
                    {currentInitialLevel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Additional Controls & Residual Risk */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center justify-between">
              <span>3. Tindakan Pengendalian Tambahan & Risiko Residu (Residual Risk)</span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${residualColors.badge}`}>
                Residual: Score {currentResidualScore} ({currentResidualLevel})
              </span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Hierarki Pengendalian Tambahan
                </label>
                <select
                  value={formData.additional_control_type}
                  onChange={(e) => handleChange("additional_control_type", e.target.value as ControlType)}
                  className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-500"
                >
                  {Object.entries(CONTROL_TYPE_LABELS).map(([code, label]) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Uraian Rencana Tindakan Tambahan
                </label>
                <input
                  type="text"
                  placeholder="Misal: Pasang continuous gas detector, exhaust blower, sertifikasi K3 khusus"
                  value={formData.additional_control_desc}
                  onChange={(e) => handleChange("additional_control_desc", e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Likelihood & Severity Residual */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Likelihood Residu (L: 1-5)
                </label>
                <select
                  value={formData.residual_likelihood}
                  onChange={(e) => handleChange("residual_likelihood", Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {LIKELIHOOD_DESCRIPTIONS[num].title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Severity Residu (S: 1-5)
                </label>
                <select
                  value={formData.residual_severity}
                  onChange={(e) => handleChange("residual_severity", Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {SEVERITY_DESCRIPTIONS[num].title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Residual Score Badge */}
              <div className="flex flex-col justify-center items-center bg-slate-900/90 rounded-lg border border-slate-800 p-2">
                <span className="text-[11px] text-slate-400 font-medium">Skor Residu Setelah Kontrol:</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xl font-black text-white">
                    {formData.residual_likelihood} × {formData.residual_severity} = {currentResidualScore}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded font-bold border ${residualColors.badge}`}>
                    {currentResidualLevel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Action Tracking & Governance */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-3">
              4. Penanggung Jawab & Status Tindakan
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  PIC (Penanggung Jawab) <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nama & Jabatan"
                  value={formData.pic}
                  onChange={(e) => handleChange("pic", e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Target Due Date
                </label>
                <input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => handleChange("due_date", e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Status Tindakan
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange("status", e.target.value as RiskStatus)}
                  className="w-full px-3 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500 font-medium"
                >
                  <option value="Open">🔴 Open (Belum Selesai)</option>
                  <option value="In Progress">🟡 In Progress (Sedang Dikerjakan)</option>
                  <option value="Closed">🟢 Closed (Selesai & Terverifikasi)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Standar Legal / Regulasi Acuan
                </label>
                <input
                  type="text"
                  placeholder="Permenaker / UU / ISO 45001"
                  value={formData.legal_standard}
                  onChange={(e) => handleChange("legal_standard", e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-800/80 border-t border-slate-700 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? "Menyimpan..." : initialData ? "Update Data Risiko" : "Simpan Asesmen Risiko"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
