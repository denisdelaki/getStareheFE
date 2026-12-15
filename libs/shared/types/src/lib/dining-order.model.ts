export type OrderStatus = 'received' | 'preparing' | 'on-the-way' | 'delivered';

export interface OrderLine {
  readonly id: string;
  /** Full dish name (order tracking). */
  readonly name: string;
  /** Short name used in payment summaries. */
  readonly summaryName: string;
  readonly quantity: number;
  /** Unit price in KES. */
  readonly unitPrice: number;
}

export interface DiningOrder {
  readonly id: string;
  readonly trackingToken?: string;
  readonly lines: readonly OrderLine[];
  readonly deliveryMode: string;
  readonly deliveryLocation: string;
  readonly instructions: string;
  /** e.g. 0.16 for 16%. */
  readonly taxRate: number;
  /** e.g. 0.1 for 10%. */
  readonly tipRate: number;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly status: OrderStatus;
  readonly etaMinMinutes: number;
  readonly etaMaxMinutes: number;
}

export interface OrderTotals {
  readonly subtotal: number;
  readonly taxes: number;
  readonly tip: number;
  readonly total: number;
}

export function priceOrder(order: Pick<DiningOrder, 'lines' | 'taxRate' | 'tipRate'>): OrderTotals {
  const subtotal = order.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const taxes = Math.round(subtotal * order.taxRate);
  const tip = Math.round(subtotal * order.tipRate);
  return { subtotal, taxes, tip, total: subtotal + taxes + tip };
}
