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
import { AuthService } from '@org/shared-auth';
import { CapabilityService } from '@org/shared-tenant';
import type {
  KitchenOrderRecord,
  KitchenOrderStatus,
  MenuItemRecord,
  PosPaymentMethod,
  PosReceiptRecord,
} from '@org/shared-types';

interface CartLine {
  dish: MenuItemRecord;
  quantity: number;
  modifiers: string[];
  unitPrice: number;
}

@Component({
  selector: 'lib-hotel-admin-feature-kitchen',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-kitchen.html',
  styleUrl: './hotel-admin-feature-kitchen.css',
})
export class HotelAdminFeatureKitchen {
  readonly Math = Math;
  private readonly adminData = inject(AdminDataService);
  private readonly authService = inject(AuthService, { optional: true });
  private readonly capabilityService = inject(CapabilityService);

  readonly selectedOutlet = signal<string>('all');
  readonly soundOn = signal<boolean>(true);
  readonly selectedReceipt = signal<PosReceiptRecord | null>(null);
  readonly activeReceiptOrder = signal<KitchenOrderRecord | null>(null);

  // POS Quick Billing Modal State
  readonly posModalOpen = signal<boolean>(false);
  readonly selectedCategory = signal<string>('All');
  readonly selectedTableNumber = signal<string>('Takeaway Counter');
  readonly selectedServer = signal<string>('');
  readonly fulfillmentType = signal<'dine_in' | 'takeaway'>('dine_in');
  readonly posCart = signal<CartLine[]>([]);
  readonly activePaymentMethod = signal<PosPaymentMethod>('M-Pesa');
  readonly paymentMethods: readonly PosPaymentMethod[] = ['M-Pesa', 'Visa', 'Cash'];
  readonly splitParts = signal<number>(2);
  readonly splitModalOpen = signal<boolean>(false);

  // Printer routing selection
  readonly printToKitchen = signal<boolean>(true);
  readonly printToBar = signal<boolean>(true);
  readonly printToReceipt = signal<boolean>(true);
  readonly printNotice = signal<string | null>(null);

  readonly orders = this.adminData.kitchenOrders;
  readonly menuItems = this.adminData.menuItems;
  readonly tables = this.adminData.tables;
  readonly staffRoster = this.adminData.staffRoster;

  readonly tableOptions = computed(() => {
    const dynamic = this.tables().map((t) => ({
      value: t.label || `Table ${t.tableNumber}`,
      label: `${t.label || `Table ${t.tableNumber}`} (${t.capacity} guests)`,
    }));
    return [...dynamic, { value: 'Takeaway Counter', label: 'Takeaway Counter' }];
  });

  readonly serverOptions = computed(() => {
    const names = new Set<string>();
    for (const emp of this.staffRoster()) {
      if (emp.name) names.add(emp.name);
    }
    const current = this.authService?.currentUser()?.displayName;
    if (current) names.add(current);
    return Array.from(names);
  });

  readonly isDiningOnly = this.capabilityService.isDiningOnly;

  readonly categories = computed(() => {
    const set = new Set<string>(['All']);
    for (const item of this.menuItems()) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set);
  });

  readonly filteredMenuItems = computed(() => {
    const cat = this.selectedCategory();
    if (cat === 'All') return this.menuItems();
    return this.menuItems().filter((m) => m.category === cat);
  });

  readonly cartSubtotal = computed(() => {
    return this.posCart().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  });

  readonly cartTaxes = computed(() => Math.round(this.cartSubtotal() * 0.16));
  readonly cartTotal = computed(() => this.cartSubtotal() + this.cartTaxes());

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

  async advanceOrderStatus(orderId: string, nextStatus: KitchenOrderStatus): Promise<void> {
    try {
      await this.adminData.updateKitchenOrderStatus(orderId, nextStatus);
    } catch (error) {
      console.error('Unable to update order status:', error);
      return;
    }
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
    this.activeReceiptOrder.set(order);
    const destinations: ('kitchen' | 'bar' | 'receipt_printer')[] = [];
    if (this.printToKitchen()) destinations.push('kitchen');
    if (this.printToBar()) destinations.push('bar');
    if (this.printToReceipt()) destinations.push('receipt_printer');

    const receipt = this.adminData.createOrPrintReceipt(order.id, destinations);
    this.selectedReceipt.set(receipt);
  }

  regenerateReceipt(): void {
    const order = this.activeReceiptOrder();
    if (!order) return;
    const destinations: ('kitchen' | 'bar' | 'receipt_printer')[] = [];
    if (this.printToKitchen()) destinations.push('kitchen');
    if (this.printToBar()) destinations.push('bar');
    if (this.printToReceipt()) destinations.push('receipt_printer');

    const updated = this.adminData.createOrPrintReceipt(order.id, destinations);
    this.selectedReceipt.set(updated);
    this.showPrintNotice(`Receipt #${updated.receiptNumber} regenerated (Reprint count: ${updated.reprintCount})`);
  }

  sendToPrinters(): void {
    const destinations: string[] = [];
    if (this.printToKitchen()) destinations.push('Kitchen Station');
    if (this.printToBar()) destinations.push('Bar Station');
    if (this.printToReceipt()) destinations.push('Thermal Receipt Printer');

    if (destinations.length === 0) {
      this.showPrintNotice('Please select at least one printer destination');
      return;
    }

    this.showPrintNotice(`Dispatched order tickets to: ${destinations.join(', ')}`);
  }

  closeReceipt(): void {
    this.selectedReceipt.set(null);
    this.activeReceiptOrder.set(null);
    this.printNotice.set(null);
  }

  private showPrintNotice(msg: string): void {
    this.printNotice.set(msg);
    setTimeout(() => {
      this.printNotice.set(null);
    }, 4000);
  }

  // POS Quick Billing
  openPosModal(): void {
    const firstTable = this.tableOptions()[0]?.value || 'Takeaway Counter';
    const firstServer = this.serverOptions()[0] || this.authService?.currentUser()?.displayName || 'Staff';
    if (!this.selectedTableNumber() || this.selectedTableNumber() === 'Takeaway Counter') {
      this.selectedTableNumber.set(firstTable);
    }
    if (!this.selectedServer()) {
      this.selectedServer.set(firstServer);
    }
    this.posModalOpen.set(true);
  }

  closePosModal(): void {
    this.posModalOpen.set(false);
  }

  addToCart(dish: MenuItemRecord): void {
    const current = [...this.posCart()];
    const existing = current.find((c) => c.dish.id === dish.id);
    if (existing) {
      existing.quantity += 1;
      this.posCart.set(current);
    } else {
      const price = (dish.isHappyHourEligible && dish.happyHourPrice) ? dish.happyHourPrice : dish.price;
      this.posCart.set([
        ...current,
        {
          dish,
          quantity: 1,
          modifiers: dish.modifierGroups?.[0] ? [dish.modifierGroups[0].options[0].name] : [],
          unitPrice: price,
        },
      ]);
    }
  }

  changeQuantity(index: number, delta: number): void {
    const current = [...this.posCart()];
    const item = current[index];
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      current.splice(index, 1);
    }
    this.posCart.set(current);
  }

  selectModifier(itemIndex: number, modifier: string): void {
    const current = [...this.posCart()];
    const item = current[itemIndex];
    if (!item) return;
    item.modifiers = [modifier];
    this.posCart.set(current);
  }

  // One Touch Re-order
  oneTouchReorder(): void {
    // Populate cart with top items from the tenant's menu
    const menu = this.menuItems();
    if (menu.length === 0) return;
    this.posCart.set([
      { dish: menu[0], quantity: 1, modifiers: [], unitPrice: menu[0].price },
      ...(menu[1] ? [{ dish: menu[1], quantity: 1, modifiers: [], unitPrice: menu[1].price }] : []),
    ]);
  }

  clearCart(): void {
    this.posCart.set([]);
  }

  firePosOrder(): void {
    if (this.posCart().length === 0) return;
    const orderNumber = `#${Math.floor(1060 + Math.random() * 40)}`;
    const table = this.selectedTableNumber();
    const server = this.selectedServer();
    const items = this.posCart().map((c) => ({
      quantity: c.quantity,
      name: c.dish.name,
      modifiers: c.modifiers,
      unitPrice: c.unitPrice,
      station: c.dish.station || 'kitchen',
    }));

    const newOrder: KitchenOrderRecord = {
      id: `SG-${orderNumber.replace('#', '')}`,
      tenantId: this.adminData.tenantId(),
      orderNumber,
      suite: table,
      tableNumber: table.replace('Table ', ''),
      fulfillmentType: this.fulfillmentType(),
      relativeTime: 'Just now',
      deliveryMode: this.fulfillmentType() === 'dine_in' ? `Dine-in (${table})` : 'Takeaway (Counter)',
      items,
      status: 'new',
      totalAmount: this.cartTotal(),
      orderedAt: new Date().toISOString(),
      serverName: server,
      printerDestinations: ['kitchen', 'bar'],
      paymentStatus: 'paid',
    };

    this.adminData.createKitchenOrder(newOrder);
    this.adminData.createOrPrintReceipt(newOrder.id, ['kitchen', 'receipt_printer']);
    this.clearCart();
    this.closePosModal();
    this.showPrintNotice(`Order ${orderNumber} fired to Kitchen & Bar! Receipt printed.`);
  }
}
