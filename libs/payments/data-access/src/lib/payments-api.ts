import { Injectable, InjectionToken } from '@angular/core';
import { Observable, from, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiService, type MethodEnum } from '@org/shared-api-client';
import type { DiningOrder, OrderStatus } from '@org/shared-types';

export type PaymentMethod = 'card' | 'mpesa' | 'paypal' | 'room-charge';

export interface PayOrderRequest {
  readonly orderId: string;
  readonly method: PaymentMethod;
  readonly amount: number;
  readonly mpesaPhone?: string;
  readonly promoCode?: string;
}

export interface PaymentResult {
  readonly status: 'paid' | 'pending' | string;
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

function mapOrderStatus(status?: string): OrderStatus {
  const s = (status || '').toLowerCase();
  if (s === 'delivered' || s === 'completed') return 'delivered';
  if (s === 'on_the_way' || s === 'on-the-way' || s === 'ready') return 'on-the-way';
  if (s === 'preparing' || s === 'in_progress') return 'preparing';
  return 'received';
}

function toApiPaymentMethod(method: PaymentMethod): MethodEnum {
  if (method === 'mpesa') return 'mpesa_stk';
  return 'card';
}

@Injectable({ providedIn: 'root' })
export class HttpPaymentsApi implements PaymentsApi {
  getCheckoutOrder(orderId: string): Observable<DiningOrder> {
    return from(ApiService.apiV1PublicDiningOrdersRetrieve(orderId)).pipe(
      map((res: any) => {
        if (!res || !res.id) {
          throw new Error(`Order ${orderId} not found`);
        }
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
          id: res.id,
          trackingToken: res.trackingToken || orderId,
          lines,
          deliveryMode: res.fulfillment || '',
          deliveryLocation: res.roomNumber || '',
          instructions: res.specialInstructions || '',
          taxRate,
          tipRate: 0,
          imageUrl: '',
          imageAlt: res.customerName || 'Dining order',
          status: mapOrderStatus(res.status),
          etaMinMinutes: 15,
          etaMaxMinutes: 25,
        };
      }),
      catchError((err) => throwError(() => err))
    );
  }

  validatePromo(_code: string): Observable<PromoResult> {
    return of<PromoResult>({
      valid: false,
      discountRate: 0,
      message: 'Promo code validation is handled on the backend.',
    });
  }

  payOrder(request: PayOrderRequest): Observable<PaymentResult> {
    return from(
      ApiService.apiV1PublicPaymentsInitiateCreate({
        orderId: request.orderId,
        method: toApiPaymentMethod(request.method),
        phoneNumber: request.mpesaPhone,
      })
    ).pipe(
      map((res) => ({
        status: res.status || 'paid',
        receiptId: res.reference || res.paymentId,
      })),
      catchError((err) => throwError(() => err))
    );
  }
}

export const PAYMENTS_API = new InjectionToken<PaymentsApi>('PAYMENTS_API', {
  providedIn: 'root',
  factory: () => new HttpPaymentsApi(),
});
