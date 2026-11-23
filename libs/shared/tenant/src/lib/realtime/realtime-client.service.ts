import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import type { TenantId } from '../models/tenant.models';
import { TenantConfigService } from '../services/tenant-config.service';

export interface RealtimeEvent<T = unknown> {
  eventId: string;
  tenantId: TenantId;
  type:
    | 'booking.created'
    | 'booking.updated'
    | 'booking.cancelled'
    | 'booking.checked_in'
    | 'order.created'
    | 'order.status_changed'
    | 'payment.succeeded'
    | 'payment.failed'
    | 'payment.refunded'
    | 'room.status_changed'
    | 'inventory.low';
  timestamp: string;
  payload: T;
}

export interface IRealtimeClient {
  events$: Observable<RealtimeEvent>;
  connected: () => boolean;
  on<T = unknown>(type: RealtimeEvent['type']): Observable<RealtimeEvent<T>>;
  emit<T = unknown>(type: RealtimeEvent['type'], payload: T): void;
}

export const REALTIME_CLIENT = new InjectionToken<IRealtimeClient>('REALTIME_CLIENT');

@Injectable({ providedIn: 'root' })
export class RealtimeClientService implements IRealtimeClient {
  private readonly tenantConfigService = inject(TenantConfigService);
  private readonly eventSubject = new Subject<RealtimeEvent>();

  readonly events$ = this.eventSubject.asObservable();
  readonly isConnected = signal(true);

  connected(): boolean {
    return this.isConnected();
  }

  on<T = unknown>(type: RealtimeEvent['type']): Observable<RealtimeEvent<T>> {
    return this.events$.pipe(
      filter((e) => e.type === type && e.tenantId === this.tenantConfigService.tenantId()),
    ) as Observable<RealtimeEvent<T>>;
  }

  emit<T = unknown>(type: RealtimeEvent['type'], payload: T): void {
    const event: RealtimeEvent<T> = {
      eventId: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      tenantId: this.tenantConfigService.tenantId(),
      type,
      timestamp: new Date().toISOString(),
      payload,
    };
    this.eventSubject.next(event as RealtimeEvent);
  }
}
