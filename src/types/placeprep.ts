export type UserRole = 'STUDENT' | 'TRAINER' | 'PLACEMENT_OFFICER' | 'SUPER_ADMIN';

export interface CollegeSummary {
  id: string;
  name: string;
  code: string;
  domain: string;
  city: string;
  state: string;
}

export interface DepartmentSummary {
  id: string;
  collegeId: string;
  name: string;
  code: string;
}

export interface BatchSummary {
  id: string;
  collegeId: string;
  departmentId: string | null;
  name: string;
  graduationYear: number;
}

export interface AuthUser {
  id: string;
  firebaseUid: string;
  collegeId: string | null;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  lastLoginAt: string | null;
}

export interface AuthSessionState {
  loading: boolean;
  firebaseSignedIn: boolean;
  registered: boolean;
  canClaimSuperAdmin: boolean;
  firebaseInfo: {
    uid: string;
    email: string;
    name: string;
    picture: string | null;
  } | null;
  user: AuthUser | null;
  college: CollegeSummary | null;
  error: string | null;
}

export interface IntegrationItem {
  id: string;
  name: string;
  configured: boolean;
  mode: 'LIVE' | 'ADAPTER_UNCONFIGURED';
  purpose: string;
  requiredEnvVars: string[];
  setupInstructions: string;
}
