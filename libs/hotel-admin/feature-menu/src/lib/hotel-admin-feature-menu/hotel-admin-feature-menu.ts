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

  readonly selectedCategory = signal<string>('all');
  readonly menuItems = this.adminData.menuItems;
  readonly ingredients = this.adminData.ingredients;

  readonly filteredMenuItems = computed(() => {
    const cat = this.selectedCategory().toLowerCase();
    if (cat === 'all') {
      return this.menuItems();
    }
    return this.menuItems().filter((item) => item.category.toLowerCase() === cat);
  });
}
