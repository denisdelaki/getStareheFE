import { Injectable, InjectionToken } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DEMO_DINING_ORDER, type DiningOrder } from '@org/shared-types';

export abstract class OrdersApi {
  abstract getOrder(orderId: string): Observable<DiningOrder>;
}

@Injectable({ providedIn: 'root' })
export class MockOrdersApi implements OrdersApi {
  getOrder(): Observable<DiningOrder> {
    return of(DEMO_DINING_ORDER);
  }
}

export const ORDERS_API = new InjectionToken<OrdersApi>('ORDERS_API', {
  providedIn: 'root',
  factory: () => new MockOrdersApi(),
});
