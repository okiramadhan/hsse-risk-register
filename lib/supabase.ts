import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { RiskItem, RiskFormData } from '@/types/risk';
import { INITIAL_MOCK_RISKS } from './mockData';
import { calculateRiskScore, parseControlsString } from './riskUtils';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Support both standard ANON_KEY and new Supabase PUBLISHABLE_KEY naming
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'https://your-project.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// LocalStorage helpers for offline demo fallback
const LOCAL_STORAGE_KEY = 'hsse_risk_register_data_v1';

function getLocalData(): RiskItem[] {
  if (typeof window === 'undefined') return INITIAL_MOCK_RISKS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_RISKS));
      return INITIAL_MOCK_RISKS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read from localStorage', err);
    return INITIAL_MOCK_RISKS;
  }
}

function saveLocalData(data: RiskItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save to localStorage', err);
  }
}

export async function fetchRisks(): Promise<RiskItem[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('risks')
        .select('*')
        .order('id', { ascending: false });

      if (error) {
        console.error('Supabase fetch error:', error);
        throw error;
      }
      
      const hydratedData = (data || []).map((row: any) => {
        let zone = row.zone;
        let location = row.location;
        let activity = row.activity || "";

        // If zone/location column in DB didn't exist, retrieve from tags in activity string
        if (activity.startsWith("[LOKASI:")) {
          const match = activity.match(/^\[LOKASI:\s*([^\]]+)\]\s*(.*)$/);
          if (match) {
            location = match[1].trim();
            zone = match[1].trim();
            activity = match[2].trim();
          }
        } else if (activity.startsWith("[ZONA:")) {
          const match = activity.match(/^\[ZONA:\s*([^\]]+)\]\s*(.*)$/);
          if (match) {
            zone = match[1].trim();
            location = match[1].trim();
            activity = match[2].trim();
          }
        }

        const effectiveLoc = location || zone || "Jatibarang";

        const existing_controls =
          row.existing_controls && Object.keys(row.existing_controls).length > 0
            ? row.existing_controls
            : parseControlsString(row.existing_control_desc, row.existing_control_type);

        const additional_controls =
          row.additional_controls && Object.keys(row.additional_controls).length > 0
            ? row.additional_controls
            : parseControlsString(row.additional_control_desc, row.additional_control_type);

        return {
          ...row,
          activity,
          zone: effectiveLoc,
          location: effectiveLoc,
          existing_controls,
          additional_controls,
        } as RiskItem;
      });

      return hydratedData;
    } catch (err) {
      console.error('Supabase connection error:', err);
      throw err;
    }
  }
  return getLocalData();
}

// Helper to format payload for Supabase database compatibility
function formatSupabasePayload(item: any) {
  const { initial_risk_score, residual_risk_score, id, created_at, ...cleaned } = item;

  // Ensure single-string fields exist even if multi-controls are used
  if (!cleaned.existing_control_desc && cleaned.existing_controls) {
    const list = Object.entries(cleaned.existing_controls)
      .filter(([_, v]) => typeof v === "string" && v.trim().length > 0)
      .map(([k, v]) => `[${k}] ${v}`);
    if (list.length > 0) {
      cleaned.existing_control_desc = list.join('; ');
      cleaned.existing_control_type = 'AC';
    }
  }

  if (!cleaned.additional_control_desc && cleaned.additional_controls) {
    const list = Object.entries(cleaned.additional_controls)
      .filter(([_, v]) => typeof v === "string" && v.trim().length > 0)
      .map(([k, v]) => `[${k}] ${v}`);
    if (list.length > 0) {
      cleaned.additional_control_desc = list.join('; ');
      cleaned.additional_control_type = 'EC';
    }
  }

  // Ensure due_date is null if empty string so PostgreSQL date column doesn't throw syntax error
  if (!cleaned.due_date || (typeof cleaned.due_date === 'string' && cleaned.due_date.trim() === '')) {
    cleaned.due_date = null;
  }

  // Safe fallback strings for non-nullable DB columns
  cleaned.activity = cleaned.activity?.trim() || "Aktivitas Operasional";
  cleaned.hazard_threat = cleaned.hazard_threat?.trim() || "-";
  cleaned.risk_description = cleaned.risk_description?.trim() || "-";
  cleaned.pic = cleaned.pic?.trim() || "Tim HSSE";
  cleaned.status = cleaned.status || "Open";
  cleaned.aspect_category = cleaned.aspect_category || "Safety";
  cleaned.impact_category = cleaned.impact_category || "People";
  cleaned.legal_standard = cleaned.legal_standard?.trim() || "-";
  cleaned.existing_control_desc = cleaned.existing_control_desc?.trim() || "-";
  cleaned.additional_control_desc = cleaned.additional_control_desc?.trim() || "-";

  return cleaned;
}

export async function createRisk(item: RiskFormData): Promise<RiskItem> {
  const initialScore = calculateRiskScore(item.initial_likelihood, item.initial_severity);
  const residualScore = calculateRiskScore(item.residual_likelihood, item.residual_severity);

  if (isSupabaseConfigured && supabase) {
    const payload = formatSupabasePayload(item);

    try {
      // 1. Try inserting full payload (including zone/project_name/controls if present in DB)
      let { data, error } = await supabase
        .from('risks')
        .insert([payload])
        .select()
        .single();

      // 2. If error is column missing (e.g. 'zone', 'project_name', or 'controls' not in DB schema)
      if (error && (error.message?.includes('column') || error.code === 'PGRST204')) {
        console.warn('Retrying insert with embedded zone tag for backward compatibility:', error.message);
        
        // Encode location into activity string so it permanently persists in Supabase!
        const fallbackPayload = { ...payload };
        delete fallbackPayload.existing_controls;
        delete fallbackPayload.additional_controls;
        delete fallbackPayload.zone;
        delete fallbackPayload.location;
        delete fallbackPayload.project_name;

        const tag = item.location || item.zone;
        if (tag && tag.trim()) {
          fallbackPayload.activity = `[LOKASI: ${tag.trim()}] ${fallbackPayload.activity}`;
        }

        const res = await supabase
          .from('risks')
          .insert([fallbackPayload])
          .select()
          .single();
        data = res.data;
        error = res.error;
      }

      if (!error && data) {
        const cleanActivity = (data.activity || item.activity || "").replace(/^\[(LOKASI|ZONA):\s*[^\]]+\]\s*/, "");
        return {
          ...data,
          activity: cleanActivity,
          zone: item.zone || item.location || data.zone || data.location,
          location: item.location || item.zone || data.location || data.zone,
          project_name: item.project_name || data.project_name,
          existing_controls: item.existing_controls || data.existing_controls,
          additional_controls: item.additional_controls || data.additional_controls,
        } as RiskItem;
      }

      if (error) {
        console.error('Supabase insert failed:', error);
        throw error;
      }
    } catch (err) {
      console.error('Supabase insert exception:', err);
      throw err;
    }
  }

  // Fallback to local storage if supabase is not configured
  const current = getLocalData();
  const newId = `RSK-${String(current.length + 1).padStart(3, '0')}`;
  const newItem: RiskItem = {
    ...item,
    id: newId,
    initial_risk_score: initialScore,
    residual_risk_score: residualScore,
    created_at: new Date().toISOString(),
  };
  const updated = [newItem, ...current];
  saveLocalData(updated);
  return newItem;
}

export async function updateRisk(id: string | number, item: Partial<RiskFormData>): Promise<RiskItem> {
  const initialScore =
    item.initial_likelihood && item.initial_severity
      ? calculateRiskScore(item.initial_likelihood, item.initial_severity)
      : undefined;

  const residualScore =
    item.residual_likelihood && item.residual_severity
      ? calculateRiskScore(item.residual_likelihood, item.residual_severity)
      : undefined;

  if (isSupabaseConfigured && supabase) {
    const payload = formatSupabasePayload(item);

    try {
      // 1. Try full update
      let { data, error } = await supabase
        .from('risks')
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      // 2. If table doesn't have newer columns
      if (error && (error.message?.includes('column') || error.code === 'PGRST204')) {
        console.warn('Retrying update with embedded location tag for backward compatibility:', error.message);
        const fallbackPayload = { ...payload };
        delete fallbackPayload.existing_controls;
        delete fallbackPayload.additional_controls;
        delete fallbackPayload.zone;
        delete fallbackPayload.location;
        delete fallbackPayload.project_name;

        const tag = item.location || item.zone;
        if (tag && tag.trim() && fallbackPayload.activity) {
          fallbackPayload.activity = `[LOKASI: ${tag.trim()}] ${fallbackPayload.activity.replace(/^\[(LOKASI|ZONA):\s*[^\]]+\]\s*/, "")}`;
        }

        const res = await supabase
          .from('risks')
          .update(fallbackPayload)
          .eq('id', id)
          .select()
          .single();
        data = res.data;
        error = res.error;
      }

      if (!error && data) {
        const cleanActivity = (data.activity || item.activity || "").replace(/^\[(LOKASI|ZONA):\s*[^\]]+\]\s*/, "");
        return {
          ...data,
          activity: cleanActivity,
          zone: item.zone || item.location || data.zone || data.location,
          location: item.location || item.zone || data.location || data.zone,
          project_name: item.project_name || data.project_name,
          existing_controls: item.existing_controls || data.existing_controls,
          additional_controls: item.additional_controls || data.additional_controls,
        } as RiskItem;
      }

      if (error) {
        console.error('Supabase update failed:', error);
        throw error;
      }
    } catch (err) {
      console.error('Supabase update exception:', err);
      throw err;
    }
  }

  // Fallback to local storage
  const current = getLocalData();
  const index = current.findIndex((r) => String(r.id) === String(id));
  if (index === -1) {
    throw new Error(`Risk with ID ${id} not found.`);
  }

  const updatedItem: RiskItem = {
    ...current[index],
    ...item,
    ...(initialScore !== undefined ? { initial_risk_score: initialScore } : {}),
    ...(residualScore !== undefined ? { residual_risk_score: residualScore } : {}),
  };
  current[index] = updatedItem;
  saveLocalData(current);
  return updatedItem;
}

export async function deleteRisk(id: string | number): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('risks').delete().eq('id', id);
      if (error) {
        console.error('Supabase delete error:', error);
        throw error;
      }
      return;
    } catch (err) {
      console.error('Supabase delete exception:', err);
      throw err;
    }
  }

  const current = getLocalData();
  const filtered = current.filter((r) => String(r.id) !== String(id));
  saveLocalData(filtered);
}

export function resetToMockData(): RiskItem[] {
  saveLocalData(INITIAL_MOCK_RISKS);
  return INITIAL_MOCK_RISKS;
}
