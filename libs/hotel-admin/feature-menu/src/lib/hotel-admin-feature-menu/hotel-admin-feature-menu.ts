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
import { StatusBadgeComponent } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-menu',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-menu.html',
  styleUrl: './hotel-admin-feature-menu.css',
})
export class HotelAdminFeatureMenu {
  private readonly adminData = inject(AdminDataService);

  readonly activeTab = signal<'menu' | 'promotions'>('menu');
  readonly selectedCategory = signal<string>('all');
  readonly menuItems = this.adminData.menuItems;
  readonly ingredients = this.adminData.ingredients;
  readonly happyHourOffers = this.adminData.happyHourOffers;
  readonly comboOffers = this.adminData.comboOffers;

  readonly newOfferModalOpen = signal(false);
  readonly newOfferName = signal('');
  readonly newOfferCategory = signal('Drinks');
  readonly newOfferDiscount = signal<number>(20);
  readonly newOfferStart = signal('16:00');
  readonly newOfferEnd = signal('19:00');

  // Add Dish state
  readonly addDishModalOpen = signal(false);
  readonly newDishName = signal('');
  readonly newDishCategory = signal<'Breakfast' | 'Lunch' | 'Dinner' | 'Combos' | 'Drinks'>('Dinner');
  readonly newDishPrice = signal<number>(2400);
  readonly newDishDescription = signal('');
  readonly newDishStation = signal<'kitchen' | 'bar' | 'grill'>('kitchen');
  readonly newDishDietary = signal('Fresh catch, Local');
  readonly newDishStockStatus = signal<'Available' | 'Low stock' | 'Out of stock'>('Available');

  openAddDishModal(): void {
    this.newDishName.set('');
    this.newDishCategory.set('Dinner');
    this.newDishPrice.set(2400);
    this.newDishDescription.set('');
    this.newDishStation.set('kitchen');
    this.newDishDietary.set('Fresh catch, Local');
    this.newDishStockStatus.set('Available');
    this.addDishModalOpen.set(true);
  }

  closeAddDishModal(): void {
    this.addDishModalOpen.set(false);
  }

  submitAddDish(): void {
    const name = this.newDishName().trim();
    if (!name) return;

    const dietaryTags = this.newDishDietary()
      ? this.newDishDietary().split(',').map((t) => t.trim()).filter(Boolean)
      : ['Fresh'];

    this.adminData.createMenuItem({
      name,
      category: this.newDishCategory(),
      price: Number(this.newDishPrice()) || 0,
      description: this.newDishDescription().trim() || undefined,
      dietaryTags,
      stockStatus: this.newDishStockStatus(),
      station: this.newDishStation(),
    });

    this.closeAddDishModal();
  }

  readonly filteredMenuItems = computed(() => {
    const cat = this.selectedCategory().toLowerCase();
    if (cat === 'all') {
      return this.menuItems();
    }
    return this.menuItems().filter((item) => item.category.toLowerCase() === cat);
  });

  saveHappyHourOffer(): void {
    if (!this.newOfferName().trim()) return;
    this.adminData.createHappyHourOffer({
      name: this.newOfferName().trim(),
      description: `${this.newOfferDiscount()}% off all ${this.newOfferCategory()}`,
      daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: this.newOfferStart(),
      endTime: this.newOfferEnd(),
      discountPercent: this.newOfferDiscount(),
      applicableCategory: this.newOfferCategory(),
      active: true,
    });
    this.newOfferName.set('');
    this.newOfferModalOpen.set(false);
  }
}
