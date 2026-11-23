import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import { PlatformKpiCardComponent } from '@org/platform-admin-ui';

@Component({
  selector: 'lib-platform-admin-feature-analytics',
  standalone: true,
  imports: [CommonModule, PlatformKpiCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './platform-admin-feature-analytics.html',
  styleUrl: './platform-admin-feature-analytics.css',
})
export class PlatformAdminFeatureAnalytics {
  readonly dataService = inject(PlatformAdminDataService);

  readonly overview = this.dataService.overview;
  readonly tenants = this.dataService.tenants;

  readonly lodgingTenants = () => this.tenants().filter((t) => !t.isDiningOnly);
  readonly diningTenants = () => this.tenants().filter((t) => t.isDiningOnly);
}
