import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ChatbotFeatureWidget } from '@org/chatbot-feature-widget';
import { TenantConfigService, withTenantPrefix } from '@org/shared-tenant';

@Component({
  selector: 'app-minimal-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, ChatbotFeatureWidget],
  templateUrl: './minimal-layout.html',
  styleUrl: './minimal-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MinimalLayout {
  private readonly tenantConfig = inject(TenantConfigService);
  readonly tenant = this.tenantConfig.tenant;
  readonly homeRoute = computed(() => withTenantPrefix('/'));
}
