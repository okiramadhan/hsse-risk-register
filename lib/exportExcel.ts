import ExcelJS from "exceljs";
import { RiskItem } from "@/types/risk";

export interface ExcelProjectMeta {
  zone?: string;
  project?: string;
  routine?: string;
  location?: string;
  assessmentDate?: string;
  riskOwner?: string;
  riskCoordinator?: string;
  phase?: string;
  status?: string;
  lastContract?: string;
}

export async function exportRiskRegisterToExcel(
  risks: RiskItem[],
  filename = "HSSE_Risk_Register.xlsx",
  projectMeta?: ExcelProjectMeta
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "HSSE Management System";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("PONS", {
    views: [{ showGridLines: true }],
  });

  // 1. Initial Column Definitions
  worksheet.columns = [
    { key: "no", width: 6 },                   // A: No
    { key: "r_id", width: 12 },                // B: R-ID
    { key: "activity", width: 38 },            // C: Aktivitas/Fasilitas/Asset
    { key: "hazard", width: 32 },              // D: Hazard/Threat/Aspek
    { key: "impact", width: 16 },              // E: Impact/Severity (PEAR)
    { key: "risk_desc", width: 44 },           // F: Risk Description
    { key: "aspect", width: 14 },              // G: Aspek
    { key: "ex_type", width: 10 },             // H: Existing Control Type
    { key: "ex_desc", width: 45 },             // I: Existing Control Description
    { key: "init_l", width: 14 },              // J: Probability/Likelihood
    { key: "init_s", width: 10 },              // K: Severity
    { key: "init_score", width: 16 },          // L: Initial Risk Level
    { key: "add_type", width: 10 },            // M: Additional Control Type
    { key: "add_desc", width: 45 },            // N: Additional Control Description
    { key: "res_l", width: 14 },               // O: Probability/Likelihood
    { key: "res_s", width: 10 },               // P: Severity
    { key: "res_score", width: 16 },           // Q: Residual Risk Level
    { key: "pic", width: 22 },                 // R: PIC/Responsible
    { key: "due_date", width: 14 },            // S: Due Date
    { key: "status", width: 14 },              // T: Status
    { key: "curr_score", width: 16 },          // U: Current Risk Level
    { key: "legal", width: 40 },               // V: Legal, Standard & Information
    { key: "mah", width: 10 },                 // W: MAH
  ];

  // Helper Border Styles
  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: "thin", color: { argb: "FF94A3B8" } },
    left: { style: "thin", color: { argb: "FF94A3B8" } },
    bottom: { style: "thin", color: { argb: "FF94A3B8" } },
    right: { style: "thin", color: { argb: "FF94A3B8" } },
  };

  const mediumBorder: Partial<ExcelJS.Borders> = {
    top: { style: "medium", color: { argb: "FF334155" } },
    left: { style: "medium", color: { argb: "FF334155" } },
    bottom: { style: "medium", color: { argb: "FF334155" } },
    right: { style: "medium", color: { argb: "FF334155" } },
  };

  // 2. Title Row (Row 2)
  worksheet.mergeCells("D2:L2");
  const titleCell = worksheet.getCell("D2");
  titleCell.value = "HSSE RISK REGISTER";
  titleCell.font = { name: "Calibri", size: 14, bold: true, color: { argb: "FF1E293B" } };
  titleCell.alignment = { vertical: "middle", horizontal: "center" };

  // 3. Metadata Box (Rows 4 to 8) with Editable Placeholders
  const zoneVal = projectMeta?.zone || "[Silakan isi nama Zona]";
  const projVal = projectMeta?.project || "[Silakan isi Pekerjaan/Proyek]";
  const routineVal = projectMeta?.routine || "[Silakan isi Rutin / Non-Rutin]";
  const locVal = projectMeta?.location || "[Silakan isi Lokasi Lapangan]";
  const dateVal = projectMeta?.assessmentDate || new Date().toLocaleDateString("id-ID", { dateStyle: "long" });
  const ownerVal = projectMeta?.riskOwner || "[Silakan isi Risk Owner]";
  const coordVal = projectMeta?.riskCoordinator || "[Silakan isi Risk Coordinator]";
  const phaseVal = projectMeta?.phase || "[Silakan isi Fase Proyek/Operasi]";
  const statusVal = projectMeta?.status || "[Silakan isi Status Register]";
  const contractVal = projectMeta?.lastContract || "-";

  const metaRows = [
    { row: 4, label1: "Zona", val1: zoneVal, label2: "Risk Owner", val2: ownerVal },
    { row: 5, label1: "Pekerjaan/Proyek", val1: projVal, label2: "Risk Coordinator", val2: coordVal },
    { row: 6, label1: "Rutin/Non Rutin", val1: routineVal, label2: "Fase", val2: phaseVal },
    { row: 7, label1: "Lokasi", val1: locVal, label2: "Status", val2: statusVal },
    { row: 8, label1: "Tanggal Risk Assessment", val1: dateVal, label2: "Kontrak Terakhir", val2: contractVal },
  ];

  metaRows.forEach(({ row, label1, val1, label2, val2 }) => {
    // Left pair (Cols C & D)
    const cCell = worksheet.getCell(`C${row}`);
    cCell.value = label1;
    cCell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF334155" } };
    cCell.alignment = { vertical: "middle" };

    const dCell = worksheet.getCell(`D${row}`);
    dCell.value = val1;
    dCell.font = {
      name: "Calibri",
      size: 10,
      italic: val1.startsWith("[Silakan"),
      color: { argb: val1.startsWith("[Silakan") ? "FF64748B" : "FF0F172A" },
    };
    dCell.alignment = { vertical: "middle" };

    // Right pair (Cols E & F)
    const eCell = worksheet.getCell(`E${row}`);
    eCell.value = label2;
    eCell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF334155" } };
    eCell.alignment = { vertical: "middle" };

    const fCell = worksheet.getCell(`F${row}`);
    fCell.value = val2;
    fCell.font = {
      name: "Calibri",
      size: 10,
      italic: val2.startsWith("[Silakan"),
      color: { argb: val2.startsWith("[Silakan") ? "FF64748B" : "FF0F172A" },
    };
    fCell.alignment = { vertical: "middle" };
  });

  // 4. Main Table Headers (Row 10 & 11)
  const row10 = worksheet.getRow(10);
  const row11 = worksheet.getRow(11);
  row10.height = 28;
  row11.height = 24;

  // Set values on row 10
  row10.values = [
    "No",
    "R-ID",
    "Aktivitas/Fasilitas/Asset",
    "Hazard/Threat/Aspek",
    "Impact/Severity (PEAR)",
    "Risk Description (Event & Consequence)",
    "Aspek (H/S/Sec/E/Soc)",
    "Existing Control",
    "", // for col I
    "Probability / Likelihood",
    "Severity",
    "Initial Risk Level",
    "Additional Control",
    "", // for col N
    "Probability / Likelihood",
    "Severity",
    "Residual Risk Level",
    "PIC / Responsible",
    "Due Date",
    "Status",
    "Current Risk Level",
    "Legal, Standard & Information",
    "MAH",
  ];

  // Set values on row 11 for subheaders
  row11.getCell(8).value = "Type";
  row11.getCell(9).value = "Description";
  row11.getCell(13).value = "Type";
  row11.getCell(14).value = "Description";

  // Merge Header Cells across rows 10 & 11
  const mergesToApply = [
    "A10:A11", // No
    "B10:B11", // R-ID
    "C10:C11", // Aktivitas
    "D10:D11", // Hazard
    "E10:E11", // Impact
    "F10:F11", // Risk Desc
    "G10:G11", // Aspek
    "H10:I10", // Existing Control Group (cols H & I on row 10)
    "J10:J11", // Init L
    "K10:K11", // Init S
    "L10:L11", // Init Score
    "M10:N10", // Additional Control Group (cols M & N on row 10)
    "O10:O11", // Res L
    "P10:P11", // Res S
    "Q10:Q11", // Res Score
    "R10:R11", // PIC
    "S10:S11", // Due Date
    "T10:T11", // Status
    "U10:U11", // Current Risk Level
    "V10:V11", // Legal Standard
    "W10:W11", // MAH
  ];

  mergesToApply.forEach((m) => worksheet.mergeCells(m));

  // Style Header Rows (Navy/Blue header with white text)
  for (let c = 1; c <= 23; c++) {
    const cell10 = row10.getCell(c);
    const cell11 = row11.getCell(c);

    [cell10, cell11].forEach((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF1E3A8A" }, // Deep Navy Blue
      };
      cell.font = {
        name: "Calibri",
        size: 9.5,
        bold: true,
        color: { argb: "FFFFFFFF" },
      };
      cell.alignment = {
        vertical: "middle",
        horizontal: "center",
        wrapText: true,
      };
      cell.border = thinBorder;
    });
  }

  // 5. Populate Data Rows: 5 Hierarchy Sub-rows per Risk Item (EL, SUB, EC, AC, PPE)
  const hierarchyTypes = ["EL", "SUB", "EC", "AC", "PPE"] as const;
  let currentRow = 12;

  risks.forEach((item, index) => {
    const initScore = Number(item.initial_risk_score) || (item.initial_likelihood * item.initial_severity);
    const resScore = Number(item.residual_risk_score) || (item.residual_likelihood * item.residual_severity);

    const exMap = item.existing_controls || {};
    const addMap = item.additional_controls || {};

    const startRow = currentRow;
    const endRow = currentRow + 4; // 5 rows block

    hierarchyTypes.forEach((hType, hIdx) => {
      const dataRow = worksheet.getRow(startRow + hIdx);

      const exDesc =
        (hType === "PPE" ? exMap.APD : exMap[hType as keyof typeof exMap]) ||
        (hIdx === 0 && !exMap.EL && !exMap.SUB && !exMap.EC && !exMap.AC && !exMap.APD ? item.existing_control_desc : "") ||
        "";

      const addDesc =
        (hType === "PPE" ? addMap.APD : addMap[hType as keyof typeof addMap]) ||
        (hIdx === 0 && !addMap.EL && !addMap.SUB && !addMap.EC && !addMap.AC && !addMap.APD ? item.additional_control_desc : "") ||
        "";

      // Calculate dynamic row height based on text length (wrapText lines)
      const descLength = Math.max(exDesc ? exDesc.length : 0, addDesc ? addDesc.length : 0);
      const descLines = Math.max(1, Math.ceil(descLength / 42));

      // If text is long, generously increase row height so everything is clearly visible
      dataRow.height = Math.max(24, descLines * 19);

      dataRow.values = [
        index + 1,
        item.id ? `RSK-${String(item.id).padStart(3, "0")}` : `RSK-${String(index + 1).padStart(3, "0")}`,
        item.activity || "-",
        item.hazard_threat || "-",
        item.impact_category || "People",
        item.risk_description || "-",
        item.aspect_category || "Safety",
        hType,
        exDesc || null,
        Number(item.initial_likelihood) || 1,
        Number(item.initial_severity) || 1,
        initScore,
        hType,
        addDesc || null,
        Number(item.residual_likelihood) || 1,
        Number(item.residual_severity) || 1,
        resScore,
        item.pic || "-",
        item.due_date || "-",
        item.status || "Open",
        resScore,
        item.legal_standard || "-",
        "Tidak",
      ];

      // Format individual cells in the sub-row
      for (let c = 1; c <= 23; c++) {
        const cell = dataRow.getCell(c);
        cell.border = thinBorder;
        cell.font = { name: "Calibri", size: 9.5, color: { argb: "FF0F172A" } };

        if (index % 2 === 1) {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFF8FAFC" },
          };
        }

        // Center aligned columns
        if ([1, 2, 5, 7, 8, 10, 11, 13, 15, 16, 19, 20, 23].includes(c)) {
          cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
        } else if ([12, 17, 21].includes(c)) {
          const scoreVal = c === 12 ? initScore : resScore;
          cell.alignment = { vertical: "middle", horizontal: "center" };
          cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: getScoreFontColor(scoreVal) } };
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: getScoreFill(scoreVal) },
          };
        } else {
          cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
        }
      }
    });

    // Helper for risk score color badge (Kategori I to V)
    function getScoreFill(score: number): string {
      if (score >= 15) return "FFFEE2E2"; // Light Red (Kat V: 15-25)
      if (score >= 10) return "FFFFEDD5"; // Light Amber (Kat IV: 10-12)
      if (score >= 5) return "FFFEF08A";  // Light Yellow (Kat III: 5-9)
      if (score === 4) return "FFECFCCB"; // Light Lime (Kat II: 4)
      return "FFD1FAE5";                 // Light Emerald (Kat I: 1-3)
    }

    function getScoreFontColor(score: number): string {
      if (score >= 15) return "FF991B1B"; // Dark Red
      if (score >= 10) return "FF9A3412"; // Dark Amber
      if (score >= 5) return "FF854D0E";  // Dark Yellow
      if (score === 4) return "FF3F6212"; // Dark Lime
      return "FF065F46";                 // Dark Emerald
    }

    // Merge multi-row cells across the 5 rows for this item (except columns H, I, M, N which vary per hierarchy)
    const colsToMerge = [
      "A", "B", "C", "D", "E", "F", "G",
      "J", "K", "L",
      "O", "P", "Q", "R", "S", "T", "U", "V", "W"
    ];
    colsToMerge.forEach((colLetter) => {
      worksheet.mergeCells(`${colLetter}${startRow}:${colLetter}${endRow}`);
    });

    currentRow += 5;
  });

  // Dynamic Column Auto-Expansion for Columns with Long Content
  // (Col I: Existing Control Desc & Col N: Additional Control Desc)
  let maxExLen = 45;
  let maxAddLen = 45;
  risks.forEach((r) => {
    const exValues = Object.values(r.existing_controls || {});
    exValues.forEach((v) => {
      if (v && v.length > maxExLen) maxExLen = v.length;
    });
    const addValues = Object.values(r.additional_controls || {});
    addValues.forEach((v) => {
      if (v && v.length > maxAddLen) maxAddLen = v.length;
    });
  });

  const colI = worksheet.getColumn(9); // Col I
  const colN = worksheet.getColumn(14); // Col N
  colI.width = Math.min(80, Math.max(45, Math.ceil(maxExLen * 0.7)));
  colN.width = Math.min(80, Math.max(45, Math.ceil(maxAddLen * 0.7)));

  // 6. Generate Buffer & Trigger Browser Download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.URL.revokeObjectURL(url);
}
