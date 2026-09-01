import { ControlType, RiskLevel, RiskCategoryInfo, ControlHierarchyMap } from "@/types/risk";

export const CONTROL_HIERARCHY_ORDER: ControlType[] = ["EL", "SUB", "EC", "AC", "APD"];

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

/**
 * Parses a combined string like "[EL] foo; [SUB] bar" or "[EL] foo [SUB] bar"
 * or single plain string into a ControlHierarchyMap
 */
export function parseControlsString(
  rawDesc?: string,
  rawType?: ControlType
): ControlHierarchyMap {
  const result: ControlHierarchyMap = {
    EL: "",
    SUB: "",
    EC: "",
    AC: "",
    APD: "",
  };

  if (!rawDesc || !rawDesc.trim()) {
    return result;
  }

  const text = rawDesc.trim();

  // Pattern matches [EL], [SUB], [EC], [AC], [APD] (case-insensitive)
  const regex = /\[(EL|SUB|EC|AC|APD)\]\s*([\s\S]*?)(?=(?:\[(?:EL|SUB|EC|AC|APD)\])|$)/gi;
  let match: RegExpExecArray | null;
  let matchFound = false;

  while ((match = regex.exec(text)) !== null) {
    matchFound = true;
    const type = match[1].toUpperCase() as ControlType;
    let content = match[2].trim();
    // Clean trailing separator like ; or - if any
    content = content.replace(/[;\s]+$/, "").trim();
    if (result[type]) {
      result[type] = `${result[type]}; ${content}`;
    } else {
      result[type] = content;
    }
  }

  // If no [TAG] pattern was found, assign to the fallback single control type
  if (!matchFound) {
    const targetType = rawType && CONTROL_HIERARCHY_ORDER.includes(rawType) ? rawType : "AC";
    result[targetType] = text;
  }

  return result;
}

export function getActiveControlsList(
  controlsMap?: ControlHierarchyMap,
  fallbackType?: ControlType,
  fallbackDesc?: string
): { type: ControlType; desc: string }[] {
  const result: { type: ControlType; desc: string }[] = [];

  // Check if controlsMap has populated fields
  if (controlsMap) {
    CONTROL_HIERARCHY_ORDER.forEach((type) => {
      const desc = controlsMap[type];
      if (desc && typeof desc === "string" && desc.trim().length > 0) {
        result.push({ type, desc: desc.trim() });
      }
    });
  }

  // If controlsMap was empty or absent, try parsing fallbackDesc
  if (result.length === 0 && fallbackDesc && fallbackDesc.trim()) {
    const parsed = parseControlsString(fallbackDesc, fallbackType);
    CONTROL_HIERARCHY_ORDER.forEach((type) => {
      const desc = parsed[type];
      if (desc && desc.trim().length > 0) {
        result.push({ type, desc: desc.trim() });
      }
    });

    // If still empty (e.g. format didn't match), push as fallback
    if (result.length === 0) {
      result.push({
        type: fallbackType || "AC",
        desc: fallbackDesc.trim(),
      });
    }
  }

  return result;
}

export function calculateRiskScore(likelihood: number, severity: number): number {
  const l = Math.min(Math.max(Number(likelihood) || 1, 1), 5);
  const s = Math.min(Math.max(Number(severity) || 1, 1), 5);
  return l * s;
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 15) return "High";
  if (score >= 10) return "Moderate to High";
  if (score >= 5) return "Moderate";
  if (score === 4) return "Low to Moderate";
  return "Low";
}

export const RISK_CATEGORY_DETAILS: Record<RiskLevel, RiskCategoryInfo> = {
  High: {
    category: "Kategori V",
    levelName: "Tinggi (High)",
    scoreRange: "15 - 25",
    color: "#EF4444",
    acceptance: "Tidak dapat diterima (Unacceptable)",
    approval: "Pimpinan Tertinggi Perusahaan",
    controlAction:
      "Serangkaian rencana mitigasi risiko harus segera dilakukan untuk mengurangi risiko dengan kondisi dan persyaratan: menunda pekerjaan hingga rencana mitigasi jangka panjang mengurangi risiko sampai ke tingkat Medium; penerapan dispensasi & mitigasi jangka pendek wajib disetujui Pimpinan Tertinggi Perusahaan; analisis risiko semi quantitative untuk skenario multiple fatalities.",
  },
  "Moderate to High": {
    category: "Kategori IV",
    levelName: "Moderate ke Tinggi (Moderate to High)",
    scoreRange: "10 - 12",
    color: "#F59E0B",
    acceptance: "Tidak dapat ditoleransi (Not tolerable)",
    approval: "Senior Manager / Setara",
    controlAction:
      "Serangkaian rencana mitigasi risiko harus segera dilakukan untuk mengurangi risiko dengan kondisi: menunda pekerjaan hingga rencana mitigasi jangka panjang mengurangi risiko sampai ke tingkat Medium; penerapan dispensasi & mitigasi jangka pendek wajib disetujui Senior Manager/Setara.",
  },
  Moderate: {
    category: "Kategori III",
    levelName: "Moderate",
    scoreRange: "5 - 9",
    color: "#EAB308",
    acceptance: "Dapat ditoleransi hanya jika tindakan pengurangan risiko tidak praktis / biaya sangat tidak proporsional (ALARP)",
    approval: "Risk Owner / Pemilik Risiko / Manager / Setara",
    controlAction:
      "Mitigasi risiko jangka pendek harus dilakukan dengan persetujuan Risk Owner/Pemilik Risiko/Manager/Setara untuk mengelola risiko sebagai bagian dari keseluruhan program pengurangan risiko yang berkesinambungan.",
  },
  "Low to Moderate": {
    category: "Kategori II",
    levelName: "Rendah ke Moderate (Low to Moderate)",
    scoreRange: "4",
    color: "#84CC16",
    acceptance: "Dapat ditoleransi (Tolerable)",
    approval: "Satu Tingkat diatas PIC / Pimpinan Area / Pemilik Risiko",
    controlAction:
      "Tingkat risiko yang secara umum dapat ditoleransi dimana mitigasi risiko jangka pendek harus dilakukan dengan persetujuan Satu Tingkat diatas PIC/Pimpinan Area/Pemilik Risiko untuk mengelola risiko.",
  },
  Low: {
    category: "Kategori I",
    levelName: "Rendah (Low)",
    scoreRange: "1 - 3",
    color: "#10B981",
    acceptance: "Dapat diterima (Acceptable)",
    approval: "Satu Tingkat diatas PIC / Pimpinan Area / Pemilik Risiko",
    controlAction:
      "Tingkat risiko yang secara umum dapat diterima dimana pengelolaan risiko secara berkesinambungan harus tertanam dan menyatu dalam seluruh kegiatan operasi untuk mencapai tujuan Zero Incident. Mitigasi risiko yang dibuat harus mendapat persetujuan dari Satu Tingkat diatas PIC/Pimpinan Area/Pemilik Risiko.",
  },
};

export function getRiskColorClass(scoreOrLevel: number | RiskLevel): {
  bg: string;
  text: string;
  badge: string;
  border: string;
  dot: string;
} {
  const level: RiskLevel = typeof scoreOrLevel === "number" ? getRiskLevel(scoreOrLevel) : scoreOrLevel;

  switch (level) {
    case "High":
      return {
        bg: "bg-red-50 dark:bg-red-950/40",
        text: "text-red-600 dark:text-red-400",
        badge: "bg-red-500/10 text-red-400 border-red-500/30",
        border: "border-red-500",
        dot: "bg-red-500",
      };
    case "Moderate to High":
      return {
        bg: "bg-amber-50 dark:bg-amber-950/40",
        text: "text-amber-600 dark:text-amber-400",
        badge: "bg-amber-500/10 text-amber-400 border-amber-500/30",
        border: "border-amber-500",
        dot: "bg-amber-500",
      };
    case "Moderate":
      return {
        bg: "bg-yellow-50 dark:bg-yellow-950/40",
        text: "text-yellow-600 dark:text-yellow-400",
        badge: "bg-yellow-500/10 text-yellow-300 border-yellow-500/30",
        border: "border-yellow-400",
        dot: "bg-yellow-400",
      };
    case "Low to Moderate":
      return {
        bg: "bg-lime-50 dark:bg-lime-950/40",
        text: "text-lime-600 dark:text-lime-400",
        badge: "bg-lime-500/10 text-lime-400 border-lime-500/30",
        border: "border-lime-500",
        dot: "bg-lime-500",
      };
    case "Low":
    default:
      return {
        bg: "bg-emerald-50 dark:bg-emerald-950/40",
        text: "text-emerald-600 dark:text-emerald-400",
        badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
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
