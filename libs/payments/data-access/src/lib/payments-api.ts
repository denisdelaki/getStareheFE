import { Injectable, InjectionToken } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { DEMO_DINING_ORDER, type DiningOrder } from '@org/shared-types';

export type PaymentMethod = 'card' | 'mpesa' | 'paypal' | 'room-charge';

export interface PayOrderRequest {
  readonly orderId: string;
  readonly method: PaymentMethod;
  readonly amount: number;
  readonly mpesaPhone?: string;
  readonly promoCode?: string;
}

export interface PaymentResult {
  readonly status: 'paid';
  readonly receiptId: string;
}

export interface PromoResult {
  readonly valid: boolean;
  /** Fractional discount on the subtotal, e.g. 0.1 for 10%. */
  readonly discountRate: number;
  readonly message: string;
}

export abstract class PaymentsApi {
  abstract getCheckoutOrder(orderId: string): Observable<DiningOrder>;
  abstract validatePromo(code: string): Observable<PromoResult>;
  abstract payOrder(request: PayOrderRequest): Observable<PaymentResult>;
}

/** Placeholder until the generated API client is available. */
@Injectable({ providedIn: 'root' })
export class MockPaymentsApi implements PaymentsApi {
  getCheckoutOrder(): Observable<DiningOrder> {
    return of(DEMO_DINING_ORDER);
  }

  validatePromo(code: string): Observable<PromoResult> {
    const valid = code.trim().toUpperCase() === 'STAREHE10';
    return of<PromoResult>({
      valid,
      discountRate: valid ? 0.1 : 0,
      message: valid ? '10% off applied.' : 'That code isn’t valid.',
    });
  }

  payOrder(request: PayOrderRequest): Observable<PaymentResult> {
    return of<PaymentResult>({
      status: 'paid',
      receiptId: `RCP-${request.orderId}`,
    }).pipe(delay(600));
  }
}

export const PAYMENTS_API = new InjectionToken<PaymentsApi>('PAYMENTS_API', {
  providedIn: 'root',
  factory: () => new MockPaymentsApi(),
});
