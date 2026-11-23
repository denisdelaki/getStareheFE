import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { AdminNavigation } from '../../navigation/admin-navigation/admin-navigation';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, AdminNavigation, RouterOutlet],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayout {
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly breadcrumb = computed(() => `WORKSPACE / ${this.tenant().name.toUpperCase()}`);
  readonly publicWebsiteUrl = computed(() => this.tenant().urls.publicSite);
}
