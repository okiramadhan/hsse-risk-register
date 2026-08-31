import { UserSession } from '@/types/auth';

export const DEMO_USERS: Record<string, { password: string; session: UserSession }> = {
  'staff@mail.com': {
    password: 'staff123',
    session: {
      id: 'usr-staff-001',
      name: 'Najmi HSSE Officer',
      email: 'staff@mail.com',
      role: 'Staff',
      department: 'HSSE Field Operations',
    },
  },
  'manager@mail.com': {
    password: 'manager123',
    session: {
      id: 'usr-mgr-001',
      name: 'Darmawan HSSE Manager',
      email: 'manager@mail.com',
      role: 'Manager',
      department: 'Corporate HSSE & Compliance',
    },
  },
};

const AUTH_STORAGE_KEY = 'hsse_auth_session_v1';

export function getStoredSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to parse auth session', err);
    return null;
  }
}

export function setStoredSession(session: UserSession): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearStoredSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function loginWithCredentials(email: string, pass: string): { success: boolean; session?: UserSession; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const user = DEMO_USERS[normalizedEmail];

  if (!user || user.password !== pass) {
    return {
      success: false,
      error: 'Email atau password salah. Silakan periksa kembali akun Anda.',
    };
  }

  setStoredSession(user.session);
  return {
    success: true,
    session: user.session,
  };
}
