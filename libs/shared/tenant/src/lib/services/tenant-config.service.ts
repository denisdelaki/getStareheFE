import { Injectable, computed, signal } from '@angular/core';
import type { TenantConfig, TenantContext, TenantId } from '../models/tenant.models';
import { TENANT_STAREHE } from './tenant-registry';

@Injectable({ providedIn: 'root' })
export class TenantConfigService {
  private readonly currentTenantSignal = signal<TenantConfig>(TENANT_STAREHE);

  readonly tenant = this.currentTenantSignal.asReadonly();
  readonly currentTenant = this.currentTenantSignal.asReadonly();
  readonly tenantId = computed<TenantId>(() => this.currentTenantSignal().tenantId);

  // Backward compatibility for existing components expecting TenantContext
  readonly tenantContext = computed<TenantContext>(() => {
    const t = this.currentTenantSignal();
    return {
      tenantId: t.tenantId,
      slug: t.slug,
      displayName: t.name,
      locale: t.locale,
      currency: t.currency,
      theme: {
        brandPrimary: t.branding.colorTokens['--color-brand-primary'] ?? '#1c1917',
        brandSecondary: '#2C2C2E',
        surface: t.branding.colorTokens['--color-surface'] ?? '#ffffff',
        foreground: t.branding.colorTokens['--color-ink'] ?? '#1a1917',
      },
      features: t.features,
    };
  });

  getTenant(): TenantConfig {
    return this.currentTenantSignal();
  }

  setTenant(config: TenantConfig): void {
    this.currentTenantSignal.set(config);
  }

  setTenantContext(context: TenantContext): void {
    // If setTenantContext is called with legacy shape, preserve or update
    const cur = this.currentTenantSignal();
    this.currentTenantSignal.set({
      ...cur,
      name: context.displayName,
      locale: context.locale,
      currency: context.currency,
      features: context.features,
    });
  }
}
