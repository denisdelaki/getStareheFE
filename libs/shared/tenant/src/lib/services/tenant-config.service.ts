import { Injectable, computed, signal } from '@angular/core';
import { ApiService, OpenAPI, apiRequest, setActiveTenantId } from '@org/shared-api-client';
import type { TenantConfig, TenantContext, TenantId } from '../models/tenant.models';
import { TENANT_STAREHE } from './tenant-registry';
import { withTenantPrefix } from './tenant-resolution.service';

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
    setActiveTenantId(config.tenantId);
  }

  /**
   * Builds a tenant-scoped route path (`/t/<tenantId>/...`) when active URL is under `/t/<tenantId>`.
   */
  route(subpath: string): string {
    return withTenantPrefix(subpath);
  }

  async loadRemoteConfig(explicitTenantId?: string): Promise<void> {
    try {
      const remote: any = explicitTenantId
        ? await apiRequest(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/tenant/config',
            query: { tenantId: explicitTenantId },
            headers: { 'X-Tenant-Id': explicitTenantId },
          })
        : await ApiService.apiV1PublicTenantConfigRetrieve();
      if (remote) {
        if (remote.id) {
          setActiveTenantId(String(remote.id));
        }
        const cur = this.currentTenantSignal();
        let mappedCapabilities = cur.capabilities;
        if (Array.isArray(remote.capabilities)) {
          const capSet = new Set(remote.capabilities);
          mappedCapabilities = {
            lodging: capSet.has('lodging'),
            dining: capSet.has('dining'),
            tableReservations: capSet.has('tableReservations') || capSet.has('table_reservations'),
            qrTableOrdering: capSet.has('qrTableOrdering') || capSet.has('qr_table_ordering'),
            posQuickBilling: capSet.has('posQuickBilling') || capSet.has('pos_quick_billing'),
            happyHourOffers: capSet.has('happyHourOffers') || capSet.has('happy_hour_offers'),
            splitBill: capSet.has('splitBill') || capSet.has('split_bill'),
            printerRouting: capSet.has('printerRouting') || capSet.has('printer_routing'),
            experiences: capSet.has('experiences'),
            loyalty: capSet.has('loyalty'),
            crm: capSet.has('crm'),
            aiConcierge: capSet.has('aiConcierge') || capSet.has('ai_concierge'),
          };
        } else if (remote.capabilities && typeof remote.capabilities === 'object') {
          mappedCapabilities = remote.capabilities as any;
        }

        const remoteColorTokens = { ...cur.branding.colorTokens };
        if (remote.branding?.primaryColor) {
          remoteColorTokens['--color-brand-primary'] = remote.branding.primaryColor;
        }
        if (remote.branding?.accentColor) {
          remoteColorTokens['--color-brand-accent'] = remote.branding.accentColor;
        }

        const remoteUrls = remote.urls && typeof remote.urls === 'object' ? remote.urls : null;

        this.currentTenantSignal.set({
          ...cur,
          tenantId: (remote.id as TenantId) || cur.tenantId,
          name: remote.name || cur.name,
          slug: remote.slug || cur.slug,
          businessType: (remote.businessType as any) || cur.businessType,
          currency: (remote as any).currency || cur.currency,
          features: (remote as any).features || cur.features,
          capabilities: mappedCapabilities,
          urls: {
            ...cur.urls,
            publicSite: remoteUrls?.public || cur.urls.publicSite,
            memberPortal: remoteUrls?.member || cur.urls.memberPortal,
            adminDashboard: remoteUrls?.admin || cur.urls.adminDashboard,
          },
          fulfillment: remote.fulfillment
            ? {
                dineIn: Boolean(remote.fulfillment['dineIn'] ?? remote.fulfillment['dine_in']),
                takeaway: Boolean(remote.fulfillment['takeaway']),
                delivery: Boolean(remote.fulfillment['delivery']),
                roomService: Boolean(
                  remote.fulfillment['roomService'] ?? remote.fulfillment['room_service']
                ),
              }
            : cur.fulfillment,
          branding: {
            ...cur.branding,
            wordmarkText: remote.name || cur.branding.wordmarkText,
            logoUrl: remote.branding?.logoUrl || cur.branding.logoUrl,
            faviconUrl: remote.branding?.faviconUrl || cur.branding.faviconUrl,
            colorTokens: remoteColorTokens,
          },
        });
      }
    } catch {
      // Keep resolved tenant shell on connection failure
    }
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
