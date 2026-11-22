import { computed, Injectable, signal } from '@angular/core';
import { DiningCartItem, DiningMenuItem } from './dining-menu.model';
import { MOCK_DINING_ITEMS } from './dining-menu.api';

@Injectable({
  providedIn: 'root',
})
export class DiningCartStore {
  // Pre-seed with the 2 items from Figma design (Swahili catch & Garden bowl)
  readonly items = signal<DiningCartItem[]>([
    { item: MOCK_DINING_ITEMS[0], quantity: 1 },
    { item: MOCK_DINING_ITEMS[1], quantity: 1 },
  ]);

  readonly specialInstructions = signal<string>(
    'No peanuts, please. Sauce on the side.'
  );

  readonly fulfillmentType = signal<'room' | 'dine-in' | 'pickup'>('room');
  readonly roomNumber = signal<string>('Suite 204');

  // Meal comparison items
  readonly comparedMealIds = signal<readonly string[]>([]);

  // Computed Pricing
  readonly itemCount = computed(() =>
    this.items().reduce((sum, entry) => sum + entry.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.items().reduce(
      (sum, entry) => sum + entry.item.price * entry.quantity,
      0
    )
  );

  readonly taxes = computed(() => Math.round(this.subtotal() * 0.16));
  readonly tip = computed(() => Math.round(this.subtotal() * 0.1));
  readonly total = computed(() => this.subtotal() + this.taxes() + this.tip());

  // Mutators
  addItem(item: DiningMenuItem, qty = 1): void {
    const current = this.items();
    const existingIndex = current.findIndex((e) => e.item.id === item.id);

    if (existingIndex >= 0) {
      const updated = [...current];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + qty,
      };
      this.items.set(updated);
    } else {
      this.items.set([...current, { item, quantity: qty }]);
    }
  }

  updateQuantity(itemId: string, newQty: number): void {
    if (newQty <= 0) {
      this.removeItem(itemId);
      return;
    }
    const updated = this.items().map((entry) =>
      entry.item.id === itemId ? { ...entry, quantity: newQty } : entry
    );
    this.items.set(updated);
  }

  removeItem(itemId: string): void {
    this.items.set(this.items().filter((entry) => entry.item.id !== itemId));
  }

  clearCart(): void {
    this.items.set([]);
  }

  setSpecialInstructions(text: string): void {
    this.specialInstructions.set(text);
  }

  setFulfillmentType(type: 'room' | 'dine-in' | 'pickup'): void {
    this.fulfillmentType.set(type);
  }

  setRoomNumber(room: string): void {
    this.roomNumber.set(room);
  }

  toggleMealCompare(itemId: string): void {
    const list = this.comparedMealIds();
    if (list.includes(itemId)) {
      this.comparedMealIds.set(list.filter((id) => id !== itemId));
    } else {
      this.comparedMealIds.set([...list, itemId].slice(0, 3));
    }
  }

  isMealCompared(itemId: string): boolean {
    return this.comparedMealIds().includes(itemId);
  }
}
