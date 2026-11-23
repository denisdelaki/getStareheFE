import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminDataService } from '@org/hotel-admin-data-access';
import type { KitchenOrderRecord, KitchenOrderStatus } from '@org/shared-types';

@Component({
  selector: 'lib-hotel-admin-feature-kitchen',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-kitchen.html',
  styleUrl: './hotel-admin-feature-kitchen.css',
})
export class HotelAdminFeatureKitchen {
  private readonly adminData = inject(AdminDataService);

  readonly selectedOutlet = signal<string>('all');
  readonly soundOn = signal<boolean>(true);
  readonly selectedReceipt = signal<KitchenOrderRecord | null>(null);

  readonly orders = this.adminData.kitchenOrders;

  readonly newOrders = computed(() =>
    this.orders().filter((o) => o.status === 'new'),
  );

  readonly preparingOrders = computed(() =>
    this.orders().filter((o) => o.status === 'preparing'),
  );

  readonly readyOrders = computed(() =>
    this.orders().filter((o) => o.status === 'ready'),
  );

  readonly deliveredOrders = computed(() =>
    this.orders().filter((o) => o.status === 'delivered'),
  );

  toggleSound(): void {
    this.soundOn.update((s) => !s);
  }

  advanceOrderStatus(orderId: string, nextStatus: KitchenOrderStatus): void {
    this.adminData.updateKitchenOrderStatus(orderId, nextStatus);
    if (this.soundOn() && typeof window !== 'undefined' && 'AudioContext' in window) {
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = nextStatus === 'ready' ? 880 : 587.33;
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } catch {
        // AudioContext silent fallback
      }
    }
  }

  viewReceipt(order: KitchenOrderRecord): void {
    this.selectedReceipt.set(order);
  }

  closeReceipt(): void {
    this.selectedReceipt.set(null);
  }
}
