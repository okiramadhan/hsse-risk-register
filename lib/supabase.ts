import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { RiskItem, RiskFormData } from '@/types/risk';
import { INITIAL_MOCK_RISKS } from './mockData';
import { calculateRiskScore } from './riskUtils';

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
      return (data || []) as RiskItem[];
    } catch (err) {
      console.error('Supabase connection error:', err);
      throw err;
    }
  }
  return getLocalData();
}

export async function createRisk(item: RiskFormData): Promise<RiskItem> {
  const initialScore = calculateRiskScore(item.initial_likelihood, item.initial_severity);
  const residualScore = calculateRiskScore(item.residual_likelihood, item.residual_severity);

  if (isSupabaseConfigured && supabase) {
    // Note: Do not send initial_risk_score and residual_risk_score if they are generated columns in Supabase
    const { initial_risk_score, residual_risk_score, id, created_at, ...supabaseInsertData } = item as any;

    try {
      // First attempt without generated columns
      const { data, error } = await supabase
        .from('risks')
        .insert([supabaseInsertData])
        .select()
        .single();

      if (!error && data) {
        return data as RiskItem;
      }

      // If failed due to non-generated column setup, try with score fields included
      if (error) {
        console.warn('First insert attempt result:', error.message);
        const retryPayload = {
          ...supabaseInsertData,
          initial_risk_score: initialScore,
          residual_risk_score: residualScore,
        };
        const { data: retryData, error: retryError } = await supabase
          .from('risks')
          .insert([retryPayload])
          .select()
          .single();

        if (!retryError && retryData) {
          return retryData as RiskItem;
        }
        console.error('Supabase insert failed:', retryError || error);
        throw retryError || error;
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
    // Strip generated columns to avoid Postgres 428C9 error
    const { initial_risk_score, residual_risk_score, id: itemId, created_at, ...supabaseUpdateData } = item as any;

    try {
      const { data, error } = await supabase
        .from('risks')
        .update(supabaseUpdateData)
        .eq('id', id)
        .select()
        .single();

      if (!error && data) {
        return data as RiskItem;
      }

      // Retry with score fields if not generated
      if (error) {
        console.warn('Update attempt with scores retry...');
        const retryPayload = { ...supabaseUpdateData };
        if (initialScore !== undefined) retryPayload.initial_risk_score = initialScore;
        if (residualScore !== undefined) retryPayload.residual_risk_score = residualScore;

        const { data: retryData, error: retryError } = await supabase
          .from('risks')
          .update(retryPayload)
          .eq('id', id)
          .select()
          .single();

        if (!retryError && retryData) {
          return retryData as RiskItem;
        }
        console.error('Supabase update failed:', retryError || error);
        throw retryError || error;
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
