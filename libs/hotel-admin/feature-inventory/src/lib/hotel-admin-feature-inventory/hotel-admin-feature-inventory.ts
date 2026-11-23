import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';

@Component({
  selector: 'lib-hotel-admin-feature-inventory',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-inventory.html',
  styleUrl: './hotel-admin-feature-inventory.css',
})
export class HotelAdminFeatureInventory {
  private readonly adminData = inject(AdminDataService);

  readonly inventory = this.adminData.inventory;
}
