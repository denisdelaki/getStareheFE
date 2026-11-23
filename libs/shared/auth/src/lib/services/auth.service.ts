import { Injectable, computed, inject, signal } from '@angular/core';
import type {
  AuthState,
  AuthTokenBundle,
  AuthUser,
  LoginRequest,
} from '../models/auth.models';
import { SessionResetService } from './session-reset.service';

const AUTH_STORAGE_KEY = 'getstarehe.auth.state';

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
        // Safe fallback when instantiated directly outside injection context in unit tests
        this.sessionReset = undefined;
      }
    }
  }

  login(payload?: LoginRequest): void {
    // Initialize authenticated session as Amelia Reed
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
