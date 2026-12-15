import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { AuthService as GeneratedAuthService } from '@org/shared-api-client';
import type {
  PlatformAuditRecord,
  PlatformPermission,
  PlatformRole,
  PlatformUser,
} from '../models/platform-auth.models';
import { SessionResetService } from './session-reset.service';

const PLATFORM_AUTH_STORAGE_KEY = 'platform:auth.state';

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
  private readonly _auditLog = signal<PlatformAuditRecord[]>([]);

  readonly currentUser = computed(() => this.state().user);
  readonly isAuthenticated = computed(() => this.state().isAuthenticated);
  readonly accessToken = computed(() => this.state().accessToken);
  readonly auditLog = this._auditLog.asReadonly();

  async hydratePlatformSession(): Promise<PlatformUser | null> {
    try {
      const session = await GeneratedAuthService.authPlatformSessionRetrieve();
      if (!session?.user?.id) {
        this.clearLocalState();
        return null;
      }
      const user = this.mapSessionToPlatformUser(session);
      this.updateState({
        isAuthenticated: true,
        user,
        accessToken: 'cookie-session',
        stepUpVerifiedUntilEpochMs: Date.now() + 15 * 60 * 1000,
      });
      return user;
    } catch {
      this.clearLocalState();
      return null;
    }
  }

  loginWithCredentials(credentials: { email: string; password: string }): Observable<PlatformUser> {
    return from(
      GeneratedAuthService.authPlatformLoginCreate({
        identifier: credentials.email,
        password: credentials.password || '',
      })
    ).pipe(
      map((session) => {
        const user = this.mapSessionToPlatformUser(session);
        this.updateState({
          isAuthenticated: true,
          user,
          accessToken: 'cookie-session',
          stepUpVerifiedUntilEpochMs: Date.now() + 15 * 60 * 1000,
        });
        return user;
      }),
      catchError((err: any) => {
        this.clearLocalState();
        const errorObj = err?.body?.error || err?.body || err;
        return throwError(() => errorObj);
      })
    );
  }

  login(_userOverride?: Partial<PlatformUser>, credentials?: { email: string; password: string }): void {
    if (credentials) {
      this.loginWithCredentials(credentials).subscribe({ error: () => {} });
    }
  }

  logout(): void {
    GeneratedAuthService.authPlatformLogoutCreate().catch(() => {});
    const cur = this.state();
    const userId = cur.user?.id;
    this.clearLocalState();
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

  async requestStepUp(_reason: string): Promise<boolean> {
    return this.isStepUpValid();
  }

  verifyStepUp(password: string): boolean {
    if (this.isStepUpValid()) {
      return true;
    }
    if (password.trim().length > 0 && this.isAuthenticated()) {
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
    const user = this.currentUser();
    const record: PlatformAuditRecord = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      actorId: user?.id ?? '',
      actorEmail: user?.email ?? '',
      targetTenantId: event.targetTenantId,
      action: event.action,
      reason: event.reason,
      before: event.before,
      after: event.after,
      timestamp: new Date().toISOString(),
    };
    this._auditLog.update((logs) => [record, ...logs]);
    return record;
  }

  private mapSessionToPlatformUser(session: any): PlatformUser {
    const u = session.user;
    const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim();
    return {
      id: u.id,
      email: u.email,
      displayName: fullName || u.email,
      roles: ['platform_owner'],
      permissions: ['*'],
      audience: 'platform',
      mfaVerified: true,
    };
  }

  private clearLocalState(): void {
    this.updateState({
      isAuthenticated: false,
      user: null,
      accessToken: null,
      stepUpVerifiedUntilEpochMs: 0,
    });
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
    const raw = storage.getItem(PLATFORM_AUTH_STORAGE_KEY);
    if (!raw) {
      return {
        isAuthenticated: false,
        user: null,
        accessToken: null,
        stepUpVerifiedUntilEpochMs: 0,
      };
    }
    try {
      const parsed = JSON.parse(raw) as PlatformAuthState;
      if (parsed?.accessToken?.startsWith('mock_')) {
        storage.removeItem(PLATFORM_AUTH_STORAGE_KEY);
        return {
          isAuthenticated: false,
          user: null,
          accessToken: null,
          stepUpVerifiedUntilEpochMs: 0,
        };
      }
      return parsed;
    } catch {
      storage.removeItem(PLATFORM_AUTH_STORAGE_KEY);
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
      if (next.isAuthenticated) {
        storage.setItem(PLATFORM_AUTH_STORAGE_KEY, JSON.stringify(next));
      } else {
        storage.removeItem(PLATFORM_AUTH_STORAGE_KEY);
      }
    }
  }

  private getStorage(): Storage | null {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
    return null;
  }
}
