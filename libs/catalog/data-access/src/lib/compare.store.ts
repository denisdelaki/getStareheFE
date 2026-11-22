import {
  computed,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const STORAGE_KEY = 'starehe_compare_rooms';
const MAX_COMPARE_ROOMS = 3;

@Injectable({
  providedIn: 'root',
})
export class CompareStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly selectedIds = signal<readonly string[]>(this.loadInitialIds());
  readonly alertMessage = signal<string | null>(null);

  readonly count = computed(() => this.selectedIds().length);
  readonly canCompare = computed(() => this.count() >= 2);
  readonly isAtLimit = computed(() => this.count() >= MAX_COMPARE_ROOMS);

  private loadInitialIds(): readonly string[] {
    if (!this.isBrowser) return [];
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.slice(0, MAX_COMPARE_ROOMS);
        }
      }
    } catch {
      // Fallback if sessionStorage is disabled or unavailable
    }
    return [];
  }

  private persist(ids: readonly string[]): void {
    if (!this.isBrowser) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage errors
    }
  }

  isSelected(id: string): boolean {
    return this.selectedIds().includes(id);
  }

  toggle(id: string): void {
    if (this.isSelected(id)) {
      this.remove(id);
    } else {
      this.add(id);
    }
  }

  add(id: string): boolean {
    if (!id) return false;
    if (this.isSelected(id)) return true;

    if (this.selectedIds().length >= MAX_COMPARE_ROOMS) {
      this.alertMessage.set(`You can compare up to ${MAX_COMPARE_ROOMS} rooms.`);
      setTimeout(() => this.alertMessage.set(null), 4000);
      return false;
    }

    const next = [...this.selectedIds(), id];
    this.selectedIds.set(next);
    this.persist(next);
    this.alertMessage.set(null);
    return true;
  }

  remove(id: string): void {
    const next = this.selectedIds().filter((existing) => existing !== id);
    this.selectedIds.set(next);
    this.persist(next);
  }

  setFromList(ids: readonly string[]): void {
    const valid = ids.slice(0, MAX_COMPARE_ROOMS);
    this.selectedIds.set(valid);
    this.persist(valid);
  }

  clear(): void {
    this.selectedIds.set([]);
    this.persist([]);
    this.alertMessage.set(null);
  }
}
