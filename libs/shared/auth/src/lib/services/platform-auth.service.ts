import { Injectable, computed, inject, signal } from '@angular/core';
import {
  DEFAULT_MOCK_PLATFORM_OWNER,
  type PlatformAuditRecord,
  type PlatformPermission,
  type PlatformRole,
  type PlatformUser,
} from '../models/platform-auth.models';
import { SessionResetService } from './session-reset.service';

interface PlatformAuthState {
  isAuthenticated: boolean;
  user: PlatformUser | null;
  accessToken: string | null;
  stepUpVerifiedUntilEpochMs: number;
}

@Injectable({ providedIn: 'root' })
export class PlatformAuthService {
  private readonly sessionReset = inject(SessionResetService, { optional: true });

  private readonly state = signal<PlatformAuthState>(this.readInitialState());
  private readonly _auditLog = signal<PlatformAuditRecord[]>([
    {
      id: 'aud_seed_1',
      actorId: 'usr_platform_grace',
      actorEmail: 'grace.mwangi@getstarehe.com',
      targetTenantId: 'tenant-starehe',
      action: 'tenant:plan:update',
      reason: 'Annual tier renewal',
      before: { plan: 'growth' },
      after: { plan: 'luxury' },
      timestamp: new Date(Date.now() - 3600000).toISOString(),
    },
  ]);

  readonly currentUser = computed(() => this.state().user);
  readonly isAuthenticated = computed(() => this.state().isAuthenticated);
  readonly accessToken = computed(() => this.state().accessToken);
  readonly auditLog = this._auditLog.asReadonly();

  login(userOverride?: Partial<PlatformUser>): void {
    const user: PlatformUser = {
      ...DEFAULT_MOCK_PLATFORM_OWNER,
      ...userOverride,
      audience: 'platform',
    };
    const nextState: PlatformAuthState = {
      isAuthenticated: true,
      user,
      accessToken: `mock_platform_jwt_${user.id}_${Date.now()}`,
      stepUpVerifiedUntilEpochMs: Date.now() + 15 * 60 * 1000,
    };
    this.updateState(nextState);
  }

  logout(): void {
    const cur = this.state();
    const userId = cur.user?.id;
    this.updateState({
      isAuthenticated: false,
      user: null,
      accessToken: null,
      stepUpVerifiedUntilEpochMs: 0,
    });
    if (this.sessionReset) {
      this.sessionReset.resetAll('logout', undefined, userId);
    }
  }

  hasRole(role: PlatformRole): boolean {
    const user = this.state().user;
    if (!user || user.audience !== 'platform') return false;
    return user.roles.includes(role) || user.roles.includes('platform_owner');
  }

  hasPermission(permission: PlatformPermission): boolean {
    const user = this.state().user;
    if (!user || user.audience !== 'platform') return false;
    const perms = user.permissions;
    return perms.includes('*') || perms.includes(permission);
  }

  isStepUpValid(): boolean {
    return Date.now() < this.state().stepUpVerifiedUntilEpochMs;
  }

  async requestStepUp(reason: string): Promise<boolean> {
    // Re-authentication step-up challenge for destructive actions
    if (this.isStepUpValid()) {
      return true;
    }
    // Simulate biometric / TOTP prompt confirmation
    const verified = true;
    if (verified) {
      this.state.update((s) => ({
        ...s,
        stepUpVerifiedUntilEpochMs: Date.now() + 10 * 60 * 1000,
      }));
    }
    return verified;
  }

  verifyStepUp(password: string): boolean {
    if (password === 'starehe2026!' || this.isStepUpValid()) {
      this.state.update((s) => ({
        ...s,
        stepUpVerifiedUntilEpochMs: Date.now() + 15 * 60 * 1000,
      }));
      return true;
    }
    return false;
  }

  logAuditEvent(event: {
    action: string;
    targetTenantId?: string;
    reason: string;
    before?: unknown;
    after?: unknown;
  }): PlatformAuditRecord {
    const user = this.currentUser() ?? DEFAULT_MOCK_PLATFORM_OWNER;
    const record: PlatformAuditRecord = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      actorId: user.id,
      actorEmail: user.email,
      targetTenantId: event.targetTenantId,
      action: event.action,
      reason: event.reason,
      before: event.before,
      after: event.after,
      ip: '127.0.0.1',
      timestamp: new Date().toISOString(),
    };
    this._auditLog.update((logs) => [record, ...logs]);
    return record;
  }

  private storageKey(userId = 'default'): string {
    return `platform:${userId}:auth.state`;
  }

  private readInitialState(): PlatformAuthState {
    const storage = this.getStorage();
    if (!storage) {
      return {
        isAuthenticated: false,
        user: null,
        accessToken: null,
        stepUpVerifiedUntilEpochMs: 0,
      };
    }
    const raw = storage.getItem(this.storageKey(DEFAULT_MOCK_PLATFORM_OWNER.id));
    if (!raw) {
      return {
        isAuthenticated: false,
        user: null,
        accessToken: null,
        stepUpVerifiedUntilEpochMs: 0,
      };
    }
    try {
      return JSON.parse(raw) as PlatformAuthState;
    } catch {
      storage.removeItem(this.storageKey(DEFAULT_MOCK_PLATFORM_OWNER.id));
      return {
        isAuthenticated: false,
        user: null,
        accessToken: null,
        stepUpVerifiedUntilEpochMs: 0,
      };
    }
  }

  private updateState(next: PlatformAuthState): void {
    this.state.set(next);
    const storage = this.getStorage();
    if (storage) {
      const uid = next.user?.id ?? DEFAULT_MOCK_PLATFORM_OWNER.id;
      storage.setItem(this.storageKey(uid), JSON.stringify(next));
    }
  }

  private getStorage(): Storage | null {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
    return null;
  }
}
