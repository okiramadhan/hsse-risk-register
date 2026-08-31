"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";

export type ModalType = "success" | "warning" | "danger" | "info" | "approval";

interface ActionModalProps {
  isOpen: boolean;
  type?: ModalType;
  title: string;
  description: string;
  details?: { label: string; value: string }[];
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
  isLoading?: boolean;
}

export const ActionModal: React.FC<ActionModalProps> = ({
  isOpen,
  type = "info",
  title,
  description,
  details,
  confirmText = "Konfirmasi",
  cancelText = "Batal",
  onConfirm,
  onClose,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const getTheme = () => {
    switch (type) {
      case "approval":
      case "success":
        return {
          icon: CheckCircle2,
          iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
          btnConfirm: "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20",
        };
      case "danger":
        return {
          icon: AlertTriangle,
          iconBg: "bg-red-500/10 border-red-500/20 text-red-400",
          btnConfirm: "bg-red-600 hover:bg-red-500 text-white shadow-red-600/20",
        };
      case "warning":
        return {
          icon: AlertCircle,
          iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
          btnConfirm: "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20",
        };
      case "info":
      default:
        return {
          icon: Info,
          iconBg: "bg-sky-500/10 border-sky-500/20 text-sky-400",
          btnConfirm: "bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-sky-500/20",
        };
    }
  };

  const theme = getTheme();
  const IconComponent = theme.icon;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden p-6 scale-in-95 duration-150">
        
        {/* Close Top Corner */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-3.5 mb-4">
          <div className={`p-3 rounded-xl border flex-shrink-0 ${theme.iconBg}`}>
            <IconComponent className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div className="pr-6">
            <h3 className="text-base font-bold text-slate-900 tracking-tight leading-snug">
              {title}
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        {/* Extra details card (if any) */}
        {details && details.length > 0 && (
          <div className="my-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5">
            {details.map((item, idx) => (
              <div key={idx} className="flex items-start justify-between gap-2">
                <span className="text-slate-500 font-medium text-[11px]">{item.label}:</span>
                <span className="font-semibold text-slate-900 text-right line-clamp-2">{item.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-300 transition cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition shadow-md disabled:opacity-50 cursor-pointer ${theme.btnConfirm}`}
          >
            <span>{isLoading ? "Memproses..." : confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
