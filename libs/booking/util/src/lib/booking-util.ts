import { InjectionToken } from '@angular/core';

export interface StaySearchQuery {
  readonly checkIn: string; // ISO date 'YYYY-MM-DD'
  readonly checkOut: string; // ISO date 'YYYY-MM-DD'
  readonly adults: number;
  readonly children?: number;
  readonly rooms: number;
  readonly category: string;
}

export interface DateRangeSelection {
  readonly checkIn: string;
  readonly checkOut: string;
}

/**
 * Injection token for an SSR-safe and hydration-stable calendar clock.
 * Defaults to 2026-11-20 in Africa/Nairobi (UTC+3).
 */
export const STABLE_CLOCK = new InjectionToken<string>('STABLE_CLOCK', {
  providedIn: 'root',
  factory: () => '2026-11-20',
});
