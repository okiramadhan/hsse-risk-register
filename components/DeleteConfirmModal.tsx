"use client";

import React from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { RiskItem } from "@/types/risk";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  item: RiskItem | null;
  onClose: () => void;
  onConfirm: (id: string | number) => Promise<void>;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  item,
  onClose,
  onConfirm,
}) => {
  const [isDeleting, setIsDeleting] = React.useState(false);

  if (!isOpen || !item) return null;

  const handleConfirm = async () => {
    try {
      setIsDeleting(true);
      await onConfirm(item.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6">
        <div className="flex items-center gap-3 text-red-400 mb-4">
          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Hapus Data Risiko?</h3>
            <p className="text-xs text-slate-400 mt-1">Tindakan ini tidak dapat dibatalkan.</p>
          </div>
        </div>

        <div className="bg-slate-950/70 rounded-xl p-3 border border-slate-800 text-xs text-slate-300 space-y-1 mb-6">
          <div><span className="text-slate-500">ID:</span> <span className="font-semibold text-slate-200">{String(item.id)}</span></div>
          <div><span className="text-slate-500">Aktivitas:</span> {item.activity}</div>
          <div><span className="text-slate-500">Bahaya:</span> {item.hazard_threat}</div>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-red-600 hover:bg-red-500 text-white transition shadow-lg shadow-red-600/20 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isDeleting ? "Menghapus..." : "Ya, Hapus Data"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
