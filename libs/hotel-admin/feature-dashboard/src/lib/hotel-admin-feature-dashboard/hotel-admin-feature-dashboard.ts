import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';
import {
  ActivityFeedComponent,
  BarChartComponent,
  KpiCardComponent,
  StatusBadgeComponent,
} from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    KpiCardComponent,
    BarChartComponent,
    ActivityFeedComponent,
    StatusBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-dashboard.html',
  styleUrl: './hotel-admin-feature-dashboard.css',
})
export class HotelAdminFeatureDashboard {
  private readonly adminData = inject(AdminDataService);

  readonly overview = this.adminData.overview;
}
