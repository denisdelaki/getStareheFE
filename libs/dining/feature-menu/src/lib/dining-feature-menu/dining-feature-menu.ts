import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import {
  DINING_MENU_API,
  DiningCartStore,
  DiningCategory,
  DiningMenuItem,
} from '@org/dining-data-access';

export const MENU_CATEGORIES: readonly DiningCategory[] = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Drinks',
  'Combos',
];

@Component({
  selector: 'lib-dining-feature-menu',
  standalone: true,
  imports: [CommonModule, RouterLink, DecimalPipe],
  templateUrl: './dining-feature-menu.html',
  styleUrl: './dining-feature-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiningFeatureMenu implements OnInit {
  private readonly diningMenuApi = inject(DINING_MENU_API);
  readonly cartStore = inject(DiningCartStore);
  private readonly titleService = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = MENU_CATEGORIES;
  readonly selectedCategory = signal<DiningCategory>('Lunch');
  readonly menuItems = signal<readonly DiningMenuItem[]>([]);
  readonly itemQuantities = signal<Record<string, number>>({});
  readonly showMealCompare = signal<boolean>(false);

  ngOnInit(): void {
    this.titleService.setTitle('Dining Menu · Starehe House | Diani Beach');
    this.loadCategory('Lunch');
  }

  loadCategory(category: DiningCategory): void {
    this.selectedCategory.set(category);
    const sub = this.diningMenuApi.getItems(category).subscribe({
      next: (items) => {
        this.menuItems.set(items);
        const qtyMap: Record<string, number> = {};
        for (const it of items) {
          qtyMap[it.id] = 1;
        }
        this.itemQuantities.set(qtyMap);
      },
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  getItemQty(itemId: string): number {
    return this.itemQuantities()[itemId] || 1;
  }

  incrementItemQty(itemId: string): void {
    const current = this.getItemQty(itemId);
    this.itemQuantities.update((map) => ({ ...map, [itemId]: current + 1 }));
  }

  decrementItemQty(itemId: string): void {
    const current = this.getItemQty(itemId);
    if (current > 1) {
      this.itemQuantities.update((map) => ({ ...map, [itemId]: current - 1 }));
    }
  }

  addToOrder(item: DiningMenuItem): void {
    const qty = this.getItemQty(item.id);
    this.cartStore.addItem(item, qty);
  }

  toggleCompare(itemId: string): void {
    this.cartStore.toggleMealCompare(itemId);
    if (this.cartStore.comparedMealIds().length >= 2) {
      this.showMealCompare.set(true);
    }
  }

  closeMealCompare(): void {
    this.showMealCompare.set(false);
  }
}
