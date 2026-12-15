import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { DiningCartStore, ORDERS_API } from '@org/dining-data-access';

@Component({
  selector: 'lib-dining-feature-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './dining-feature-cart.html',
  styleUrl: './dining-feature-cart.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiningFeatureCart implements OnInit {
  readonly cartStore = inject(DiningCartStore);
  private readonly ordersApi = inject(ORDERS_API);
  private readonly router = inject(Router);
  private readonly titleService = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.titleService.setTitle('Your Order · Starehe Dining | Diani Beach');
  }

  proceedToPayment(): void {
    const items = this.cartStore.items();
    if (!items.length || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const fulfillmentMap = {
      room: 'room_service',
      'dine-in': 'dine_in',
      pickup: 'takeaway',
    } as const;

    const sub = this.ordersApi
      .createOrder({
        fulfillment: fulfillmentMap[this.cartStore.fulfillmentType()],
        roomNumber: this.cartStore.roomNumber() || undefined,
        specialInstructions: this.cartStore.specialInstructions() || undefined,
        items: items.map((entry) => ({
          menuItemId: entry.item.id,
          quantity: entry.quantity,
        })),
      })
      .subscribe({
        next: (order) => {
          this.isSubmitting.set(false);
          this.cartStore.clearCart();
          this.router.navigate(['/order', order.trackingToken || order.id, 'payment']);
        },
        error: () => {
          this.isSubmitting.set(false);
          this.errorMessage.set('Could not place your order. Please try again.');
        },
      });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }
}
