import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { KpiCardComponent } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-suppliers',
  standalone: true,
  imports: [CommonModule, KpiCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-suppliers.html',
  styleUrl: './hotel-admin-feature-suppliers.css',
})
export class HotelAdminFeatureSuppliers {
  private readonly adminData = inject(AdminDataService);

  readonly suppliers = this.adminData.suppliers;
  readonly inventory = this.adminData.inventory;
}
