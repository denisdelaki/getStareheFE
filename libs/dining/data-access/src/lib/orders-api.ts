import { Injectable, InjectionToken } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiService, type PublicOrderCreateRequest } from '@org/shared-api-client';
import type { DiningOrder, OrderStatus } from '@org/shared-types';

export abstract class OrdersApi {
  abstract getOrder(orderId: string): Observable<DiningOrder>;
  abstract createOrder(request: PublicOrderCreateRequest): Observable<DiningOrder>;
}

function mapOrderStatus(status?: string): OrderStatus {
  const s = (status || '').toLowerCase();
  if (s === 'delivered' || s === 'completed') return 'delivered';
  if (s === 'on_the_way' || s === 'on-the-way' || s === 'ready') return 'on-the-way';
  if (s === 'preparing' || s === 'in_progress') return 'preparing';
  return 'received';
}

function formatFulfillment(fulfillment?: string): string {
  switch (fulfillment) {
    case 'room_service':
      return 'Room delivery';
    case 'dine_in':
      return 'Dine-in';
    case 'takeaway':
      return 'Takeaway';
    case 'delivery':
      return 'Delivery';
    default:
      return fulfillment || '';
  }
}

export function mapPublicOrderToDiningOrder(res: any): DiningOrder {
  const lines = Array.isArray(res.items)
    ? res.items.map((item: any) => ({
        id: item.id,
        name: item.itemName || item.name || '',
        summaryName: item.itemName || item.name || '',
        quantity: Number(item.quantity ?? 1),
        unitPrice:
          item.unitPriceMinor != null
            ? Math.round(item.unitPriceMinor / 100)
            : Number(item.unitPrice ?? 0),
      }))
    : [];

  const subtotalMinor = Number(res.subtotalMinor ?? 0);
  const taxMinor = Number(res.taxMinor ?? 0);
  const taxRate = subtotalMinor > 0 ? taxMinor / subtotalMinor : 0.16;

  return {
    id: res.id || res.sequentialId || '',
    trackingToken: res.trackingToken || undefined,
    lines,
    deliveryMode: formatFulfillment(res.fulfillment),
    deliveryLocation: res.roomNumber || res.table?.label || '',
    instructions: res.specialInstructions || '',
    taxRate,
    tipRate: 0,
    imageUrl: res.imageUrl || '',
    imageAlt: res.customerName || 'Dining order',
    status: mapOrderStatus(res.status),
    etaMinMinutes: 15,
    etaMaxMinutes: 25,
  };
}

@Injectable({ providedIn: 'root' })
export class HttpOrdersApi implements OrdersApi {
  getOrder(orderId: string): Observable<DiningOrder> {
    return from(ApiService.apiV1PublicDiningOrdersRetrieve(orderId)).pipe(
      map((res: any) => {
        if (!res || !res.id) {
          throw new Error(`Order ${orderId} not found`);
        }
        return mapPublicOrderToDiningOrder(res);
      }),
      catchError((err) => throwError(() => err))
    );
  }

  createOrder(request: PublicOrderCreateRequest): Observable<DiningOrder> {
    return from(ApiService.apiV1PublicDiningOrdersCreate(request)).pipe(
      map((res: any) => mapPublicOrderToDiningOrder(res)),
      catchError((err) => throwError(() => err))
    );
  }
}

export const ORDERS_API = new InjectionToken<OrdersApi>('ORDERS_API', {
  providedIn: 'root',
  factory: () => new HttpOrdersApi(),
});
