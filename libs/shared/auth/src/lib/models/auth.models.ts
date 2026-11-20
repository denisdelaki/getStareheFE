export interface AuthTokenBundle {
  accessToken: string;
  refreshToken?: string;
  expiresAtEpochMs?: number;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName?: string;
  roles: string[];
  permissions: string[];
  tenantId?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  tokens: AuthTokenBundle | null;
}
