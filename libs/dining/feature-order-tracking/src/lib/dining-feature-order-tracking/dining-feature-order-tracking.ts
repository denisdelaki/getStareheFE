import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { ORDERS_API } from '@org/dining-data-access';
import { SharedUiButton } from '@org/shared-ui-button';
import { SharedUiIcon } from '@org/shared-ui-icon';
import { priceOrder, type OrderStatus } from '@org/shared-types';

interface TrackingStep {
  readonly id: OrderStatus;
  readonly label: string;
}

const STEPS: readonly TrackingStep[] = [
  { id: 'received', label: 'Received' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'on-the-way', label: 'On the way' },
  { id: 'delivered', label: 'Delivered' },
];

@Component({
  selector: 'lib-dining-feature-order-tracking',
  standalone: true,
  imports: [DecimalPipe, RouterLink, SharedUiButton, SharedUiIcon],
  templateUrl: './dining-feature-order-tracking.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiningFeatureOrderTracking {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ORDERS_API);

  protected readonly order = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('orderId') ?? ''),
      switchMap((orderId) => this.api.getOrder(orderId))
    )
  );

  protected readonly paid = computed(() => {
    const order = this.order();
    return order ? priceOrder(order).total : 0;
  });

  protected readonly steps = computed(() => {
    const status = this.order()?.status ?? 'received';
    const current = STEPS.findIndex((s) => s.id === status);
    return STEPS.map((step, index) => ({
      ...step,
      done: index <= current,
      current: index === current,
    }));
  });

  protected readonly headline = computed(() => {
    const order = this.order();
    if (!order) return '';
    return order.status === 'delivered'
      ? 'Delivered'
      : `Arriving in ${order.etaMinMinutes}–${order.etaMaxMinutes} minutes`;
  });

  protected readonly statusText = computed(() => {
    const order = this.order();
    switch (order?.status) {
      case 'received':
        return 'We’ve received your order and will begin shortly.';
      case 'on-the-way':
        return `Your order is on its way to ${order.deliveryLocation}.`;
      case 'delivered':
        return 'Enjoy your meal.';
      default:
        return 'Our kitchen is preparing your order with care.';
    }
  });
}
