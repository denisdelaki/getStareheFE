import { Injectable, signal } from '@angular/core';

export type SessionResetHandler = () => void;

@Injectable({ providedIn: 'root' })
export class SessionResetService {
  private readonly handlers = new Map<string, SessionResetHandler>();
  readonly lastResetTimestamp = signal<number>(0);

  /**
   * Register a callback to clear an in-memory store or cache on session termination.
   * Returns an unregister function.
   */
  registerResetHandler(key: string, handler: SessionResetHandler): () => void {
    this.handlers.set(key, handler);
    return () => {
      this.handlers.delete(key);
    };
  }

  /**
   * Clears all registered stores, caches, and namespaced storage on logout, tenant switch, or token expiration.
   */
  resetAll(reason = 'logout', tenantId?: string, userId?: string): void {
    // 1. Invoke all in-memory store resetters
    for (const [key, handler] of this.handlers.entries()) {
      try {
        handler();
      } catch (err) {
        console.error(`Error resetting store '${key}':`, err);
      }
    }

    // 2. Clear browser storage matching the tenant/user namespace prefix
    try {
      const storage = (globalThis as { sessionStorage?: Storage }).sessionStorage;
      if (storage) {
        const prefix = tenantId ? (userId ? `${tenantId}:${userId}:` : `${tenantId}:`) : null;
        if (prefix) {
          const keysToRemove: string[] = [];
          for (let i = 0; i < storage.length; i++) {
            const k = storage.key(i);
            if (k && k.startsWith(prefix)) {
              keysToRemove.push(k);
            }
          }
          for (const k of keysToRemove) {
            storage.removeItem(k);
          }
        }
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }

    this.lastResetTimestamp.set(Date.now());
  }
}
