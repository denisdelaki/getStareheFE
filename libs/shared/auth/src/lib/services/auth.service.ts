import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import type {
  AuthState,
  AuthTokenBundle,
  AuthUser,
  LoginRequest,
  MemberLoginRequest,
  MemberRegisterRequest,
} from '../models/auth.models';
import { mockBackend } from '@org/mock-api';
import type { TenantId } from '@org/shared-tenant';
import { SessionResetService } from './session-reset.service';

const AUTH_STORAGE_KEY = 'getstarehe.auth.user';

type SessionStorageAdapter = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

// Default prototype member matching Figma
export const DEFAULT_MOCK_MEMBER: AuthUser = {
  id: 'usr_amelia_reed',
  email: 'amelia.reed@example.com',
  displayName: 'Amelia Reed',
  roles: ['member'],
  permissions: ['view:member-portal', 'manage:preferences', 'manage:orders'],
  tenantId: 'tenant-starehe',
};

// Default prototype staff matching Figma Hotel Admin
export const DEFAULT_MOCK_STAFF: AuthUser = {
  id: 'usr_grace_mwangi',
  email: 'grace.mwangi@starehehouse.com',
  displayName: 'Grace Mwangi',
  roles: ['manager', 'hotel-admin', 'hotel-staff'],
  permissions: [
    'bookings:read',
    'bookings:write',
    'rooms:status',
    'kitchen:update',
    'menu:write',
    'services:publish',
    'payments:read',
    'payments:refund:request',
    'payments:refund:approve',
    'payroll:read',
    'reports:read',
    'suppliers:write',
    'guests:read',
    'settings:brand:write',
    'staff:write',
  ],
  tenantId: 'tenant-starehe',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sessionReset?: SessionResetService;
  private readonly state = signal<AuthState>(this.readInitialState());
  private broadcastChannel: BroadcastChannel | null = null;

  readonly authState = computed(() => this.state());
  readonly isAuthenticated = computed(() => this.state().isAuthenticated);
  readonly currentUser = computed(() => this.state().user);
  readonly accessToken = computed(
    () => this.state().tokens?.accessToken ?? null,
  );

  constructor(sessionReset?: SessionResetService) {
    if (sessionReset) {
      this.sessionReset = sessionReset;
    } else {
      try {
        this.sessionReset = inject(SessionResetService, { optional: true }) ?? undefined;
      } catch {
        this.sessionReset = undefined;
      }
    }

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel('getstarehe_auth_channel');
        this.broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'LOGOUT') {
            const currentTenantId = this.state().user?.tenantId;
            if (!event.data.tenantId || event.data.tenantId === currentTenantId) {
              this.internalLogout(false);
            }
          }
        };
      } catch {
        // Fallback for environments without BroadcastChannel
      }
    }
  }

  login(payload?: LoginRequest): void {
    const user: AuthUser = {
      id: 'usr_amelia_reed',
      email: payload?.username || 'amelia.reed@example.com',
      displayName: 'Amelia Reed',
      roles: ['member'],
      permissions: ['view:member-portal', 'manage:preferences', 'manage:orders'],
      tenantId: 'tenant-starehe',
    };
    const tokens: AuthTokenBundle = {
      accessToken: 'mock_jwt_token_amelia_reed',
      expiresAtEpochMs: Date.now() + 86400000,
    };
    this.setAuthenticatedSession(user, tokens);
  }

  loginMember(tenantId: TenantId, req: MemberLoginRequest): Observable<AuthUser> {
    try {
      const session = mockBackend.memberLogin(tenantId, req);
      const user: AuthUser = {
        id: session.user.id,
        email: session.user.email,
        phone: session.user.phone,
        displayName: session.user.displayName,
        firstName: session.user.firstName,
        lastName: session.user.lastName,
        roles: session.user.roles,
        permissions: session.user.permissions,
        tenantId: session.user.tenantId,
        tier: session.user.tier,
        pointsBalance: session.user.pointsBalance,
        isEmailVerified: session.user.isEmailVerified,
      };
      const tokens: AuthTokenBundle = {
        accessToken: session.accessToken,
        expiresAtEpochMs: new Date(session.sessionExpiresAt).getTime(),
      };
      this.setAuthenticatedSession(user, tokens);
      return of(user);
    } catch (err: any) {
      return throwError(() => err);
    }
  }

  registerMember(tenantId: TenantId, req: MemberRegisterRequest): Observable<AuthUser> {
    try {
      const session = mockBackend.memberRegister(tenantId, req);
      const user: AuthUser = {
        id: session.user.id,
        email: session.user.email,
        phone: session.user.phone,
        displayName: session.user.displayName,
        firstName: session.user.firstName,
        lastName: session.user.lastName,
        roles: session.user.roles,
        permissions: session.user.permissions,
        tenantId: session.user.tenantId,
        tier: session.user.tier,
        pointsBalance: session.user.pointsBalance,
        isEmailVerified: session.user.isEmailVerified,
      };
      const tokens: AuthTokenBundle = {
        accessToken: session.accessToken,
        expiresAtEpochMs: new Date(session.sessionExpiresAt).getTime(),
      };
      this.setAuthenticatedSession(user, tokens);
      return of(user);
    } catch (err: any) {
      return throwError(() => err);
    }
  }

  forgotPassword(tenantId: TenantId, identifier: string): Observable<{ success: boolean; message: string }> {
    try {
      const res = mockBackend.memberForgotPassword(tenantId, { identifier });
      return of(res);
    } catch (err: any) {
      return throwError(() => err);
    }
  }

  resetPassword(tenantId: TenantId, token: string, password: string): Observable<{ success: boolean; message: string }> {
    try {
      const res = mockBackend.memberResetPassword(tenantId, { token, newPassword: password });
      return of(res);
    } catch (err: any) {
      return throwError(() => err);
    }
  }

  verifyEmail(tenantId: TenantId, token: string): Observable<{ success: boolean; message: string }> {
    try {
      const res = mockBackend.memberVerifyEmail(tenantId, { token });
      return of(res);
    } catch (err: any) {
      return throwError(() => err);
    }
  }

  verifyMfa(tenantId: TenantId, mfaToken: string, code: string): Observable<AuthUser> {
    try {
      const session = mockBackend.memberMfaVerify(tenantId, { mfaToken, code });
      const user: AuthUser = {
        id: session.user.id,
        email: session.user.email,
        phone: session.user.phone,
        displayName: session.user.displayName,
        firstName: session.user.firstName,
        lastName: session.user.lastName,
        roles: session.user.roles,
        permissions: session.user.permissions,
        tenantId: session.user.tenantId,
        tier: session.user.tier,
        pointsBalance: session.user.pointsBalance,
        isEmailVerified: session.user.isEmailVerified,
      };
      const tokens: AuthTokenBundle = {
        accessToken: session.accessToken,
        expiresAtEpochMs: new Date(session.sessionExpiresAt).getTime(),
      };
      this.setAuthenticatedSession(user, tokens);
      return of(user);
    } catch (err: any) {
      return throwError(() => err);
    }
  }

  startSocialLogin(tenantId: TenantId, provider: string, returnUrl?: string): string {
    const originHost = typeof window !== 'undefined' ? window.location.host : 'starehe.getstarehe.com';
    const { authUrl } = mockBackend.startSocialAuth(tenantId, provider, returnUrl, originHost);
    return authUrl;
  }

  exchangeSocialGrant(tenantId: TenantId, grantCode: string): Observable<AuthUser> {
    try {
      const session = mockBackend.exchangeSocialGrant(tenantId, grantCode);
      const user: AuthUser = {
        id: session.user.id,
        email: session.user.email,
        phone: session.user.phone,
        displayName: session.user.displayName,
        firstName: session.user.firstName,
        lastName: session.user.lastName,
        roles: session.user.roles,
        permissions: session.user.permissions,
        tenantId: session.user.tenantId,
        tier: session.user.tier,
        pointsBalance: session.user.pointsBalance,
        isEmailVerified: session.user.isEmailVerified,
      };
      const tokens: AuthTokenBundle = {
        accessToken: session.accessToken,
        expiresAtEpochMs: new Date(session.sessionExpiresAt).getTime(),
      };
      this.setAuthenticatedSession(user, tokens);
      return of(user);
    } catch (err: any) {
      return throwError(() => err);
    }
  }

  loginAsStaff(staffUser?: Partial<AuthUser>): void {
    const user: AuthUser = {
      ...DEFAULT_MOCK_STAFF,
      ...staffUser,
    };
    const tokens: AuthTokenBundle = {
      accessToken: `mock_jwt_token_${user.id}`,
      expiresAtEpochMs: Date.now() + 86400000,
    };
    this.setAuthenticatedSession(user, tokens);
  }

  setAuthenticatedSession(user: AuthUser, tokens: AuthTokenBundle): void {
    this.updateState({
      isAuthenticated: true,
      user,
      tokens,
    });
  }

  logout(): void {
    this.internalLogout(true);
  }

  private internalLogout(broadcast: boolean): void {
    const cur = this.state();
    const tenantId = cur.user?.tenantId;
    const userId = cur.user?.id;

    this.updateState({
      isAuthenticated: false,
      user: null,
      tokens: null,
    });

    if (this.sessionReset) {
      this.sessionReset.resetAll('logout', tenantId, userId);
    }

    if (broadcast && this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({
          type: 'LOGOUT',
          tenantId,
          timestamp: Date.now(),
        });
      } catch {
        // Fallback
      }
    }
  }

  hasRole(role: string): boolean {
    return this.state().user?.roles.includes(role) ?? false;
  }

  hasPermission(permission: string): boolean {
    const perms = this.state().user?.permissions;
    if (!perms) return false;
    return perms.includes('*') || perms.includes(permission);
  }

  private readInitialState(): AuthState {
    const storage = this.sessionStorage();
    if (!storage) {
      return { isAuthenticated: false, user: null, tokens: null };
    }

    const raw = storage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return { isAuthenticated: false, user: null, tokens: null };
    }

    try {
      return JSON.parse(raw) as AuthState;
    } catch {
      storage.removeItem(AUTH_STORAGE_KEY);
      return { isAuthenticated: false, user: null, tokens: null };
    }
  }

  private updateState(next: AuthState): void {
    this.state.set(next);

    const storage = this.sessionStorage();
    if (storage) {
      storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
    }
  }

  private sessionStorage(): SessionStorageAdapter | null {
    const storage = (globalThis as { sessionStorage?: SessionStorageAdapter })
      .sessionStorage;
    return storage ?? null;
  }
}
