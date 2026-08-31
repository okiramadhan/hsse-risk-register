export type UserRole = 'Staff' | 'Manager';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatarUrl?: string;
}
