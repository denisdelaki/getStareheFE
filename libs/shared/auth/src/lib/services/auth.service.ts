import { Injectable, computed, signal } from '@angular/core';
import type {
  AuthState,
  AuthTokenBundle,
  AuthUser,
  LoginRequest,
} from '../models/auth.models';

const AUTH_STORAGE_KEY = 'getstarehe.auth.state';
type SessionStorageAdapter = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly state = signal<AuthState>(this.readInitialState());

  readonly authState = computed(() => this.state());
  readonly isAuthenticated = computed(() => this.state().isAuthenticated);
  readonly currentUser = computed(() => this.state().user);
  readonly accessToken = computed(
    () => this.state().tokens?.accessToken ?? null,
  );

  login(_payload: LoginRequest): void {
    throw new Error(
      'Auth login flow is scaffolded only. Connect this service to DRF-generated API client.',
    );
  }

  setAuthenticatedSession(user: AuthUser, tokens: AuthTokenBundle): void {
    this.updateState({
      isAuthenticated: true,
      user,
      tokens,
    });
  }

  logout(): void {
    this.updateState({
      isAuthenticated: false,
      user: null,
      tokens: null,
    });
  }

  hasRole(role: string): boolean {
    return this.state().user?.roles.includes(role) ?? false;
  }

  hasPermission(permission: string): boolean {
    return this.state().user?.permissions.includes(permission) ?? false;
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
