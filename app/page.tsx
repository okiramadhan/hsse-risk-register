"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { MetricsSummary } from "@/components/MetricsSummary";
import { RiskMatrix5x5 } from "@/components/RiskMatrix5x5";
import { TopHazardAnalytics } from "@/components/TopHazardAnalytics";
import { RiskTable } from "@/components/RiskTable";
import { RiskModalForm } from "@/components/RiskModalForm";
import { ActionModal, ModalType } from "@/components/ActionModal";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { PrintReportView } from "@/components/PrintReportView";
import { RiskItem, RiskFormData } from "@/types/risk";
import { UserSession } from "@/types/auth";
import { getStoredSession, clearStoredSession } from "@/lib/auth";
import {
  fetchRisks,
  createRisk,
  updateRisk,
  deleteRisk,
} from "@/lib/supabase";
import { exportRiskRegisterToExcel } from "@/lib/exportExcel";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  const [risks, setRisks] = useState<RiskItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState<string>("ALL");

  // Form Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RiskItem | null>(null);

  // Custom UI Action Modal State
  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    type: ModalType;
    title: string;
    description: string;
    details?: { label: string; value: string }[];
    confirmText: string;
    cancelText?: string;
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    type: "info",
    title: "",
    description: "",
    confirmText: "Konfirmasi",
    onConfirm: () => {},
  });
  const [isModalProcessing, setIsModalProcessing] = useState(false);

  // Toast Notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // View & Filter States
  const [isPrintView, setIsPrintView] = useState(false);
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<string | null>(null);
  const [matrixCellFilter, setMatrixCellFilter] = useState<{
    likelihood: number;
    severity: number;
    mode: "initial" | "residual";
  } | null>(null);

  // 1. Session Auth Check
  useEffect(() => {
    const user = getStoredSession();
    if (!user) {
      router.push("/login");
    } else {
      setSession(user);
      setIsAuthChecking(false);
    }
  }, [router]);

  // 2. Load Data from Supabase
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await fetchRisks();
      setRisks(data);
    } catch (err) {
      console.error("Failed to load risks:", err);
      addToast("error", "Gagal Memuat Data", "Terjadi kendala saat mengambil data dari database.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthChecking && session) {
      loadData();
    }
  }, [isAuthChecking, session, loadData]);

  const handleLogout = () => {
    clearStoredSession();
    router.push("/login");
  };

  // Handlers
  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleEditItem = (item: RiskItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  // Clean Custom Delete Confirmation
  const handleDeleteItem = (item: RiskItem) => {
    setActionModal({
      isOpen: true,
      type: "danger",
      title: "Hapus Data Risiko?",
      description: `Apakah Anda yakin ingin menghapus data risiko: "${item.activity}"? Tindakan ini tidak dapat dibatalkan.`,
      details: [
        { label: "ID Risiko", value: String(item.id) },
        { label: "Aktivitas", value: item.activity },
        { label: "Bahaya", value: item.hazard_threat },
      ],
      confirmText: "Ya, Hapus Data",
      cancelText: "Batal",
      onConfirm: async () => {
        try {
          setIsModalProcessing(true);
          await deleteRisk(item.id);
          setRisks((prev) => prev.filter((r) => String(r.id) !== String(item.id)));
          addToast("success", "Data Dihapus", "Item risiko berhasil dihapus dari database.");
          setActionModal((prev) => ({ ...prev, isOpen: false }));
        } catch (err: any) {
          addToast("error", "Gagal Menghapus", err.message || "Terjadi kesalahan sistem.");
        } finally {
          setIsModalProcessing(false);
        }
      },
    });
  };

  // Clean Custom Manager / Senior Analyst Approval Confirmation
  const handleApproveRisk = (item: RiskItem) => {
    const canUserApprove = session?.canApprove || session?.role === "Manager HSSE" || session?.role === "Senior Analyst HSSE PMSRM";
    if (!session || !canUserApprove) {
      addToast("error", "Akses Ditolak", "Hanya Role Senior Analyst HSSE PMSRM & Manager HSSE yang dapat melakukan approval mitigasi.");
      return;
    }

    setActionModal({
      isOpen: true,
      type: "approval",
      title: "Approve & Close Mitigasi Risiko?",
      description: "Anda akan menyetujui efektivitas kendali tambahan dan mengubah status tindakan menjadi Selesai (Closed).",
      details: [
        { label: "Aktivitas", value: item.activity },
        { label: "Kendali Tambahan", value: item.additional_control_desc || "-" },
        { label: "Skor Residu", value: `${item.residual_likelihood} × ${item.residual_severity} = ${item.residual_risk_score}` },
      ],
      confirmText: "Ya, Approve & Close",
      cancelText: "Kembali",
      onConfirm: async () => {
        try {
          setIsModalProcessing(true);
          const updated = await updateRisk(item.id, {
            ...item,
            status: "Closed",
          });
          setRisks((prev) => prev.map((r) => (r.id === item.id ? updated : r)));
          addToast("success", "Mitigasi Disetujui", `Status risiko untuk "${item.activity.substring(0, 30)}..." telah ditandai Closed.`);
          setActionModal((prev) => ({ ...prev, isOpen: false }));
        } catch (err: any) {
          addToast("error", "Gagal Melakukan Approval", err.message || "Terjadi kendala pada database.");
        } finally {
          setIsModalProcessing(false);
        }
      },
    });
  };

  const handleFormSubmit = async (formData: RiskFormData) => {
    if (editingItem) {
      const updated = await updateRisk(editingItem.id, formData);
      setRisks((prev) => prev.map((r) => (r.id === editingItem.id ? updated : r)));
      addToast("success", "Perubahan Disimpan", "Data asesmen risiko berhasil diperbarui.");
    } else {
      const created = await createRisk(formData);
      setRisks((prev) => [created, ...prev]);
      addToast("success", "Risiko Baru Ditambahkan", "Data identifikasi bahaya & risiko berhasil didaftarkan.");
    }
  };

  const handleExportExcel = () => {
    const isFiltered = selectedZone !== "ALL";
    const exportData = isFiltered
      ? risks.filter((r) => {
          const itemLoc = (r.location || r.zone || "").toLowerCase();
          return itemLoc.includes(selectedZone.toLowerCase().replace(" field", ""));
        })
      : risks;

    const safeField = isFiltered
      ? selectedZone.replace(/[^a-zA-Z0-9]/g, "_")
      : "Zona_7_All_Fields";

    const fileName = `HSSE_Risk_Register_Zona_7_${safeField}_${new Date().toISOString().split("T")[0]}.xlsx`;

    exportRiskRegisterToExcel(
      exportData,
      fileName,
      isFiltered
        ? {
            zone: "Zona 7 (Jawa Barat)",
            location: selectedZone,
            project: exportData[0]?.project_name || `Operasi & Pemeliharaan - ${selectedZone}`,
          }
        : {
            zone: "Zona 7 (Jawa Barat)",
            location: "Jatibarang, Subang, Tambun & OGT Field",
          }
    );

    addToast(
      "success",
      "Export Berhasil",
      isFiltered
        ? `File Excel khusus ${selectedZone} (${exportData.length} data) berhasil diunduh.`
        : `File Excel semua lapangan Zona 7 (${exportData.length} data) berhasil diunduh.`
    );
  };

  const handleSelectMatrixCell = (likelihood: number, severity: number, mode: "initial" | "residual") => {
    if (
      matrixCellFilter &&
      matrixCellFilter.likelihood === likelihood &&
      matrixCellFilter.severity === severity &&
      matrixCellFilter.mode === mode
    ) {
      setMatrixCellFilter(null);
    } else {
      setMatrixCellFilter({ likelihood, severity, mode });
    }
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
        <p className="text-xs">Memverifikasi sesi pengguna...</p>
      </div>
    );
  }

  if (isPrintView) {
    const isFiltered = selectedZone !== "ALL";
    const filteredPrintRisks = isFiltered
      ? risks.filter((r) => {
          const itemLoc = (r.location || r.zone || "Jatibarang").toLowerCase().trim();
          const targetLoc = selectedZone.toLowerCase().trim();
          return itemLoc.includes(targetLoc) || targetLoc.includes(itemLoc);
        })
      : risks;

    return (
      <PrintReportView
        risks={filteredPrintRisks}
        selectedLocation={isFiltered ? selectedZone : "Semua Lokasi (Zona 7)"}
        onBack={() => setIsPrintView(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/90 text-slate-900 flex flex-col font-sans">
      {/* Top Navigation with Session Info */}
      <Header
        onOpenCreateModal={handleOpenCreateModal}
        onExportExcel={handleExportExcel}
        onPrint={() => setIsPrintView(true)}
        totalRisks={risks.length}
        session={session}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-[#005BAA] mb-3" />
            <p className="text-sm font-medium">Memuat Data Risk Register dari Database...</p>
          </div>
        ) : (
          <>
            {/* Top KPI Metrics Cards */}
            <section>
              <MetricsSummary
                risks={risks}
                selectedZone={selectedZone}
                selectedLevelFilter={selectedLevelFilter}
                onSelectLevelFilter={(lvl) => {
                  setSelectedLevelFilter(lvl);
                  if (lvl) setMatrixCellFilter(null);
                }}
              />
            </section>

            {/* 5x5 Heatmap Matrix */}
            <section>
              <RiskMatrix5x5
                risks={risks}
                selectedZone={selectedZone}
                onSelectMatrixCell={handleSelectMatrixCell}
                selectedCell={matrixCellFilter}
              />
            </section>

            {/* Top 10 High Risk - Hazard Category Analytics */}
            <section>
              <TopHazardAnalytics risks={risks} selectedZone={selectedZone} />
            </section>

            {/* Master Data Table */}
            <section>
              <RiskTable
                risks={risks}
                session={session}
                onEdit={handleEditItem}
                onDelete={handleDeleteItem}
                onApproveRisk={handleApproveRisk}
                selectedLevelFilter={selectedLevelFilter}
                onClearLevelFilter={() => setSelectedLevelFilter(null)}
                matrixCellFilter={matrixCellFilter}
                onClearMatrixFilter={() => setMatrixCellFilter(null)}
                selectedZone={selectedZone}
                onSelectZone={setSelectedZone}
              />
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 space-y-1">
        <p className="text-center text-xs text-slate-600 font-semibold">
          PT Pertamina EP • Regional 2 • Zona 7 (Jatibarang Field • Subang Field • Tambun Field • OGT Field)
        </p>
        <p className="text-center text-[10px] text-slate-400 mt-0.5">
          HSSE Risk Management System • Designed for ISO 45001 & ISO 14001 Safety Compliance
        </p>
      </footer>

      {/* Risk Form Modal */}
      <RiskModalForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingItem}
      />

      {/* Custom Modern Action Confirmation Modal */}
      <ActionModal
        isOpen={actionModal.isOpen}
        type={actionModal.type}
        title={actionModal.title}
        description={actionModal.description}
        details={actionModal.details}
        confirmText={actionModal.confirmText}
        cancelText={actionModal.cancelText}
        isLoading={isModalProcessing}
        onConfirm={actionModal.onConfirm}
        onClose={() => setActionModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Floating Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
