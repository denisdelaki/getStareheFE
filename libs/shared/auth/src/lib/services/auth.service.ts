import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import type {
  AuthState,
  AuthTokenBundle,
  AuthUser,
  LoginRequest,
  MemberLoginRequest,
  MemberRegisterRequest,
} from '../models/auth.models';
import { AuthService as GeneratedAuthService, OpenAPI, apiRequest } from '@org/shared-api-client';
import type { TenantId } from '@org/shared-tenant';
import { SessionResetService } from './session-reset.service';

const AUTH_STORAGE_KEY = 'getstarehe.auth.user';

const ADMIN_DEFAULT_PERMISSIONS = [
  'overview:read',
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
  'staff:read',
  'staff:write',
];

type SessionStorageAdapter = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sessionReset?: SessionResetService;
  private readonly state = signal<AuthState>(this.readInitialState());
  private broadcastChannel: BroadcastChannel | null = null;

  readonly authState = computed(() => this.state());
  readonly isAuthenticated = computed(() => this.state().isAuthenticated);
  readonly currentUser = computed(() => this.state().user);
  readonly mustChangePassword = computed(() => Boolean(this.state().user?.mustChangePassword));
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
        // Environments without BroadcastChannel
      }
    }
  }

  async hydrateMemberSession(): Promise<AuthUser | null> {
    try {
      const session = await GeneratedAuthService.authMemberSessionRetrieve();
      if (!session?.user?.id) {
        this.clearLocalState();
        return null;
      }
      const user = this.mapSessionToUser(session, ['member'], ['view:member-portal', 'manage:preferences', 'manage:orders']);
      const tokens: AuthTokenBundle = {
        accessToken: 'cookie-session',
        expiresAtEpochMs: new Date(
          session.absolute_expires_at || session.idle_expires_at || Date.now() + 86400000
        ).getTime(),
      };
      this.setAuthenticatedSession(user, tokens);
      return user;
    } catch {
      this.clearLocalState();
      return null;
    }
  }

  async hydrateAdminSession(): Promise<AuthUser | null> {
    try {
      const session = await GeneratedAuthService.authAdminSessionRetrieve();
      if (!session?.user?.id) {
        this.clearLocalState();
        return null;
      }
      const user = this.mapSessionToUser(
        session,
        ['manager', 'hotel-admin', 'hotel-staff'],
        ADMIN_DEFAULT_PERMISSIONS
      );
      const tokens: AuthTokenBundle = {
        accessToken: 'cookie-session',
        expiresAtEpochMs: new Date(
          session.absolute_expires_at || session.idle_expires_at || Date.now() + 86400000
        ).getTime(),
      };
      this.setAuthenticatedSession(user, tokens);
      return user;
    } catch {
      this.clearLocalState();
      return null;
    }
  }

  loginAdmin(req: { identifier: string; password: string }): Observable<AuthUser> {
    return from(
      GeneratedAuthService.authAdminLoginCreate({
        identifier: req.identifier,
        password: req.password || '',
      })
    ).pipe(
      map((session) => {
        const user = this.mapSessionToUser(
          session,
          ['manager', 'hotel-admin', 'hotel-staff'],
          ADMIN_DEFAULT_PERMISSIONS
        );
        const tokens: AuthTokenBundle = {
          accessToken: 'cookie-session',
          expiresAtEpochMs: new Date(
            session.absolute_expires_at || session.idle_expires_at || Date.now() + 86400000
          ).getTime(),
        };
        this.setAuthenticatedSession(user, tokens);
        return user;
      }),
      catchError((err: any) => {
        const errorObj = err?.body?.error || err?.body || err;
        return throwError(() => errorObj);
      })
    );
  }

  loginMember(tenantId: TenantId, req: MemberLoginRequest): Observable<AuthUser> {
    return from(
      GeneratedAuthService.authMemberLoginCreate({
        identifier: req.identifier,
        password: req.password || '',
      })
    ).pipe(
      map((session) => {
        const user = this.mapSessionToUser(
          session,
          ['member'],
          ['view:member-portal', 'manage:preferences', 'manage:orders'],
          tenantId
        );
        const tokens: AuthTokenBundle = {
          accessToken: 'cookie-session',
          expiresAtEpochMs: new Date(
            session.absolute_expires_at || session.idle_expires_at || Date.now() + 86400000
          ).getTime(),
        };
        this.setAuthenticatedSession(user, tokens);
        return user;
      }),
      catchError((err: any) => {
        const errorObj = err?.body?.error || err?.body || err;
        return throwError(() => errorObj);
      })
    );
  }

  registerMember(tenantId: TenantId, req: MemberRegisterRequest): Observable<AuthUser> {
    return from(
      GeneratedAuthService.authMemberRegisterCreate({
        first_name: req.firstName || '',
        last_name: req.lastName || '',
        email: req.email,
        phone: req.phone || '',
        password: req.password || '',
        marketing_consent: req.marketingConsent ?? true,
      })
    ).pipe(
      map((session: any) => {
        if (session?.user?.id) {
          const user = this.mapSessionToUser(
            session,
            ['member'],
            ['view:member-portal', 'manage:preferences', 'manage:orders'],
            tenantId
          );
          const tokens: AuthTokenBundle = {
            accessToken: 'cookie-session',
            expiresAtEpochMs: new Date(
              session.absolute_expires_at || session.idle_expires_at || Date.now() + 86400000
            ).getTime(),
          };
          this.setAuthenticatedSession(user, tokens);
          return user;
        }
        return {
          id: '',
          email: req.email,
          firstName: req.firstName,
          lastName: req.lastName,
          roles: ['member'],
          permissions: [],
          tenantId,
          isEmailVerified: false,
        } satisfies AuthUser;
      }),
      catchError((err: any) => {
        const errorObj = err?.body?.error || err?.body || err;
        return throwError(() => errorObj);
      })
    );
  }

  forgotPassword(_tenantId: TenantId, _identifier: string): Observable<{ success: boolean; message: string }> {
    return throwError(() => ({
      code: 'ENDPOINT_NOT_AVAILABLE',
      message: 'Password reset endpoint is not yet enabled on the backend.',
    }));
  }

  resetPassword(_tenantId: TenantId, _token: string, _password: string): Observable<{ success: boolean; message: string }> {
    return throwError(() => ({
      code: 'ENDPOINT_NOT_AVAILABLE',
      message: 'Password reset confirmation endpoint is not yet enabled on the backend.',
    }));
  }

  verifyEmail(_tenantId: TenantId, _token: string): Observable<{ success: boolean; message: string }> {
    return throwError(() => ({
      code: 'ENDPOINT_NOT_AVAILABLE',
      message: 'Email verification endpoint is not yet enabled on the backend.',
    }));
  }

  verifyMfa(_tenantId: TenantId, _mfaToken: string, _code: string): Observable<AuthUser> {
    return throwError(() => ({
      code: 'ENDPOINT_NOT_AVAILABLE',
      message: 'MFA verification endpoint is not yet enabled on the backend.',
    }));
  }

  startSocialLogin(tenantId: TenantId, provider: string, returnUrl?: string): string {
    const params = new URLSearchParams();
    if (tenantId) params.set('tenantId', tenantId);
    if (returnUrl) params.set('returnUrl', returnUrl);
    const qs = params.toString();
    return `/auth/member/social/${encodeURIComponent(provider)}${qs ? `?${qs}` : ''}`;
  }

  redirectToSocialLogin(tenantId: TenantId, provider: string, returnUrl?: string): void {
    const url = this.startSocialLogin(tenantId, provider, returnUrl);
    if (typeof window !== 'undefined') {
      window.location.assign(url);
    }
  }

  exchangeSocialGrant(tenantId: TenantId, grantCode: string): Observable<AuthUser> {
    return from(
      apiRequest<any>(OpenAPI, {
        method: 'POST',
        url: '/auth/member/social/exchange',
        body: { grantCode },
        mediaType: 'application/json',
      })
    ).pipe(
      map((session) => {
        if (!session?.user?.id) {
          throw new Error('Social sign-in session could not be established.');
        }
        const user = this.mapSessionToUser(
          session,
          ['member'],
          ['view:member-portal', 'manage:preferences', 'manage:orders'],
          tenantId
        );
        const tokens: AuthTokenBundle = {
          accessToken: 'cookie-session',
          expiresAtEpochMs: new Date(
            session.absolute_expires_at || session.idle_expires_at || Date.now() + 86400000
          ).getTime(),
        };
        this.setAuthenticatedSession(user, tokens);
        return user;
      }),
      catchError((err: any) => {
        const errorObj = err?.body?.error || err?.body || err;
        return throwError(() => errorObj);
      })
    );
  }

  login(_payload?: LoginRequest): void {
    void this.hydrateMemberSession();
  }

  setAuthenticatedSession(user: AuthUser, tokens: AuthTokenBundle): void {
    this.updateState({
      isAuthenticated: true,
      user,
      tokens,
    });
  }

  logout(): void {
    GeneratedAuthService.authMemberLogoutCreate().catch(() => {});
    GeneratedAuthService.authAdminLogoutCreate().catch(() => {});
    this.internalLogout(true);
  }

  changeAdminPassword(currentPassword: string, newPassword: string): Observable<AuthUser> {
    return from(
      apiRequest<any>(OpenAPI, {
        method: 'POST',
        url: '/auth/admin/change-password',
        body: { currentPassword, newPassword },
        mediaType: 'application/json',
      })
    ).pipe(
      map(() => {
        const cur = this.state();
        const updatedUser: AuthUser = {
          ...(cur.user as AuthUser),
          mustChangePassword: false,
        };
        this.updateState({
          ...cur,
          user: updatedUser,
        });
        return updatedUser;
      }),
      catchError((err: any) => {
        const errorObj = err?.body?.error || err?.body || err;
        return throwError(() => errorObj);
      })
    );
  }

  private mapSessionToUser(
    session: any,
    roles: string[],
    permissions: string[],
    fallbackTenantId?: TenantId
  ): AuthUser {
    const u = session.user;
    const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim();
    return {
      id: u.id,
      email: u.email,
      phone: u.phone || undefined,
      firstName: u.first_name || undefined,
      lastName: u.last_name || undefined,
      displayName: fullName || u.email,
      roles,
      permissions,
      tenantId: (u.tenant_id || fallbackTenantId || undefined) as TenantId | undefined,
      isEmailVerified: true,
      mustChangePassword: Boolean(u.mustChangePassword ?? u.must_change_password ?? false),
    };
  }

  private clearLocalState(): void {
    this.updateState({
      isAuthenticated: false,
      user: null,
      tokens: null,
    });
  }

  private internalLogout(broadcast: boolean): void {
    const cur = this.state();
    const tenantId = cur.user?.tenantId;
    const userId = cur.user?.id;

    this.clearLocalState();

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
        // Ignore broadcast errors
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
      const parsed = JSON.parse(raw) as AuthState;
      // Discard any legacy mock tokens persisted in sessionStorage
      if (parsed?.tokens?.accessToken?.startsWith('mock_')) {
        storage.removeItem(AUTH_STORAGE_KEY);
        return { isAuthenticated: false, user: null, tokens: null };
      }
      return parsed;
    } catch {
      storage.removeItem(AUTH_STORAGE_KEY);
      return { isAuthenticated: false, user: null, tokens: null };
    }
  }

  private updateState(next: AuthState): void {
    this.state.set(next);

    const storage = this.sessionStorage();
    if (storage) {
      if (next.isAuthenticated) {
        storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      } else {
        storage.removeItem(AUTH_STORAGE_KEY);
      }
    }
  }

  private sessionStorage(): SessionStorageAdapter | null {
    const storage = (globalThis as { sessionStorage?: SessionStorageAdapter })
      .sessionStorage;
    return storage ?? null;
  }
}
