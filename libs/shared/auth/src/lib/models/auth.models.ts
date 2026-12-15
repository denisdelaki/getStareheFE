export interface AuthTokenBundle {
  accessToken: string;
  refreshToken?: string;
  expiresAtEpochMs?: number;
}

export interface AuthUser {
  id: string;
  email: string;
  phone?: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
  permissions: string[];
  tenantId?: string;
  tier?: string;
  pointsBalance?: number;
  isEmailVerified?: boolean;
  mustChangePassword?: boolean;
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

export type MemberAuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'RATE_LIMITED'
  | 'EMAIL_NOT_VERIFIED'
  | 'MFA_REQUIRED'
  | 'TENANT_MISMATCH'
  | 'TENANT_SUSPENDED'
  | 'ACCOUNTS_DISABLED'
  | 'PROVIDER_ERROR';

export interface MemberLoginRequest {
  identifier: string;
  password?: string;
  captchaToken?: string;
  rememberMe?: boolean;
}

export interface MemberRegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password?: string;
  marketingConsent?: boolean;
  referralCode?: string;
}

export interface ForgotPasswordRequest {
  identifier: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface MfaVerifyRequest {
  mfaToken: string;
  code: string;
}

export interface AuthSessionResponse {
  user: AuthUser;
  accessToken: string;
  sessionExpiresAt: string;
  csrfToken: string;
}

export interface AuthErrorResponse {
  error: MemberAuthErrorCode;
  message: string;
  retryAfterSeconds?: number;
  mfaToken?: string;
}

export interface MemberAccountRecord {
  id: string;
  tenantId: string;
  email: string;
  phone?: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  tier: string;
  pointsBalance: number;
  emailVerified: boolean;
  mfaEnabled: boolean;
  marketingConsent: boolean;
  referralCode?: string;
  createdAt: string;
  failedLoginAttempts: number;
  lockedUntilEpochMs?: number;
}
