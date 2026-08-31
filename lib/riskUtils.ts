import { ControlType, RiskLevel } from "@/types/risk";

export const CONTROL_TYPE_LABELS: Record<ControlType, string> = {
  EL: "EL (Elimination / Eliminasi)",
  SUB: "SUB (Substitution / Substitusi)",
  EC: "EC (Engineering Control / Rekayasa Teknik)",
  AC: "AC (Administrative Control / Administrasi)",
  APD: "APD (PPE / Alat Pelindung Diri)",
};

export const CONTROL_TYPE_SHORT: Record<ControlType, string> = {
  EL: "Elimination",
  SUB: "Substitution",
  EC: "Engineering",
  AC: "Administrative",
  APD: "APD / PPE",
};

export function calculateRiskScore(likelihood: number, severity: number): number {
  const l = Math.min(Math.max(Number(likelihood) || 1, 1), 5);
  const s = Math.min(Math.max(Number(severity) || 1, 1), 5);
  return l * s;
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 16) return "Extreme";
  if (score >= 10) return "High";
  if (score >= 5) return "Medium";
  return "Low";
}

export function getRiskColorClass(scoreOrLevel: number | RiskLevel): {
  bg: string;
  text: string;
  badge: string;
  border: string;
  dot: string;
} {
  const level: RiskLevel = typeof scoreOrLevel === "number" ? getRiskLevel(scoreOrLevel) : scoreOrLevel;

  switch (level) {
    case "Extreme":
      return {
        bg: "bg-red-50 dark:bg-red-950/40",
        text: "text-red-700 dark:text-red-400",
        badge: "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/60 dark:text-red-300 dark:border-red-800",
        border: "border-red-500",
        dot: "bg-red-500",
      };
    case "High":
      return {
        bg: "bg-orange-50 dark:bg-orange-950/40",
        text: "text-orange-700 dark:text-orange-400",
        badge: "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/60 dark:text-orange-300 dark:border-orange-800",
        border: "border-orange-500",
        dot: "bg-orange-500",
      };
    case "Medium":
      return {
        bg: "bg-amber-50 dark:bg-amber-950/40",
        text: "text-amber-700 dark:text-amber-400",
        badge: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/60 dark:text-amber-300 dark:border-amber-800",
        border: "border-amber-500",
        dot: "bg-amber-500",
      };
    case "Low":
    default:
      return {
        bg: "bg-emerald-50 dark:bg-emerald-950/40",
        text: "text-emerald-700 dark:text-emerald-400",
        badge: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-300 dark:border-emerald-800",
        border: "border-emerald-500",
        dot: "bg-emerald-500",
      };
  }
}

export const LIKELIHOOD_DESCRIPTIONS: Record<number, { title: string; desc: string }> = {
  1: { title: "1 - Rare", desc: "Hampir tidak pernah terjadi / Sangat jarang (< 1x dalam 5 tahun)" },
  2: { title: "2 - Unlikely", desc: "Jarang terjadi / Kemungkinan kecil (1x per 1-5 tahun)" },
  3: { title: "3 - Possible", desc: "Bisa terjadi / Pernah terjadi (1x per tahun)" },
  4: { title: "4 - Likely", desc: "Sering terjadi / Sangat mungkin (Beberapa kali per tahun)" },
  5: { title: "5 - Almost Certain", desc: "Pasti terjadi / Berulang secara rutin (Tiap bulan/minggu)" },
};

export const SEVERITY_DESCRIPTIONS: Record<number, { title: string; desc: string }> = {
  1: { title: "1 - Insignificant", desc: "First Aid / Kerusakan ringan (< Rp 1jt) / Dampak reputasi minor lokal" },
  2: { title: "2 - Minor", desc: "Medical Treatment Case (MTC) / Kerusakan sedang / Gangguan operasional sebentar" },
  3: { title: "3 - Moderate", desc: "Lost Time Injury (LTI) / Kerusakan berat / Pencemaran lingkungan terbatas" },
  4: { title: "4 - Major", desc: "Cacat Permanen / Fatalitas Tunggal / Dampak lingkungan signifikan / Sanksi regulasi" },
  5: { title: "5 - Catastrophic", desc: "Multiple Fatality / Kerusakan fasilitas masif / Penghentian izin operasional total" },
};
