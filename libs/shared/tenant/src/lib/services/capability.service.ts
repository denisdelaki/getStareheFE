import { Injectable, computed, inject } from '@angular/core';
import { TenantConfigService } from './tenant-config.service';
import type { TenantCapabilities, TenantFulfillment } from '../models/tenant.models';

const DEFAULT_HOTEL_CAPABILITIES: TenantCapabilities = {
  lodging: true,
  dining: true,
  tableReservations: true,
  qrTableOrdering: false,
  posQuickBilling: false,
  happyHourOffers: false,
  splitBill: false,
  printerRouting: false,
  experiences: true,
  loyalty: true,
  crm: true,
  aiConcierge: true,
};

const DEFAULT_HOTEL_FULFILLMENT: TenantFulfillment = {
  dineIn: true,
  takeaway: false,
  delivery: false,
  roomService: true,
};

const DEFAULT_RESTAURANT_CAPABILITIES: TenantCapabilities = {
  lodging: false,
  dining: true,
  tableReservations: true,
  qrTableOrdering: true,
  posQuickBilling: true,
  happyHourOffers: true,
  splitBill: true,
  printerRouting: true,
  experiences: true,
  loyalty: true,
  crm: true,
  aiConcierge: true,
};

const DEFAULT_RESTAURANT_FULFILLMENT: TenantFulfillment = {
  dineIn: true,
  takeaway: true,
  delivery: true,
  roomService: false,
};

@Injectable({ providedIn: 'root' })
export class CapabilityService {
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly capabilities = computed<TenantCapabilities>(() => {
    const t = this.tenantConfigService.tenant();
    if (t.capabilities) {
      return t.capabilities;
    }
    const isDining = t.businessType === 'restaurant' || t.businessType === 'cafe' || t.businessType === 'bar';
    return isDining ? DEFAULT_RESTAURANT_CAPABILITIES : DEFAULT_HOTEL_CAPABILITIES;
  });

  readonly fulfillment = computed<TenantFulfillment>(() => {
    const t = this.tenantConfigService.tenant();
    if (t.fulfillment) {
      return t.fulfillment;
    }
    const isDining = t.businessType === 'restaurant' || t.businessType === 'cafe' || t.businessType === 'bar';
    return isDining ? DEFAULT_RESTAURANT_FULFILLMENT : DEFAULT_HOTEL_FULFILLMENT;
  });

  readonly isLodging = computed(() => this.capabilities().lodging);
  readonly isDiningOnly = computed(() => this.capabilities().dining && !this.capabilities().lodging);

  has(capability: keyof TenantCapabilities): boolean {
    return !!this.capabilities()[capability];
  }

  canFulfill(fulfillmentType: keyof TenantFulfillment): boolean {
    // Invariant: roomService strictly requires both lodging and dining
    if (fulfillmentType === 'roomService') {
      return this.capabilities().lodging && this.capabilities().dining && this.fulfillment().roomService;
    }
    return !!this.fulfillment()[fulfillmentType];
  }
}
