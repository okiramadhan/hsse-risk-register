export type UserRole =
  | 'Staff HSSE PMSRM'
  | 'Senior Analyst HSSE PMSRM'
  | 'Manager HSSE';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatarUrl?: string;
  canApprove?: boolean;
}
