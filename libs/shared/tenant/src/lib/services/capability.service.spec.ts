import { TestBed } from '@angular/core/testing';
import { CapabilityService } from './capability.service';
import { TerminologyService } from './terminology.service';
import { TenantConfigService } from './tenant-config.service';
import { TENANT_MARA, TENANT_STAREHE, TENANT_SWAHILI_GRILL } from './tenant-registry';

describe('CapabilityService and TerminologyService', () => {
  let capabilityService: CapabilityService;
  let terminologyService: TerminologyService;
  let configService: TenantConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    capabilityService = TestBed.inject(CapabilityService);
    terminologyService = TestBed.inject(TerminologyService);
    configService = TestBed.inject(TenantConfigService);
  });

  describe('Hotel Tenant (Starehe House)', () => {
    beforeEach(() => {
      configService.setTenant(TENANT_STAREHE);
    });

    it('should identify hotel capabilities', () => {
      expect(capabilityService.isLodging()).toBe(true);
      expect(capabilityService.isDiningOnly()).toBe(false);
      expect(capabilityService.has('lodging')).toBe(true);
      expect(capabilityService.has('dining')).toBe(true);
      expect(capabilityService.canFulfill('roomService')).toBe(true);
    });

    it('should provide hotel terminology', () => {
      expect(terminologyService.propertyNoun()).toBe('hotel');
      expect(terminologyService.unitNoun()).toBe('room');
      expect(terminologyService.unitsNoun()).toBe('rooms');
      expect(terminologyService.bookingAction()).toBe('Reserve a stay');
      expect(terminologyService.backLinkText()).toBe('Back to hotel ↗');
      expect(terminologyService.primaryMetricLabel()).toBe('OCCUPANCY');
    });
  });

  describe('Dining-Only Tenant (Swahili Ocean Grill)', () => {
    beforeEach(() => {
      configService.setTenant(TENANT_SWAHILI_GRILL);
    });

    it('should identify dining-only capabilities', () => {
      expect(capabilityService.isLodging()).toBe(false);
      expect(capabilityService.isDiningOnly()).toBe(true);
      expect(capabilityService.has('lodging')).toBe(false);
      expect(capabilityService.has('dining')).toBe(true);
      expect(capabilityService.has('posQuickBilling')).toBe(true);
      expect(capabilityService.has('happyHourOffers')).toBe(true);
      expect(capabilityService.has('tableReservations')).toBe(true);
      expect(capabilityService.has('splitBill')).toBe(true);
      // Invariant: roomService strictly prohibited without lodging
      expect(capabilityService.canFulfill('roomService')).toBe(false);
      expect(capabilityService.canFulfill('dineIn')).toBe(true);
      expect(capabilityService.canFulfill('takeaway')).toBe(true);
    });

    it('should provide restaurant terminology', () => {
      expect(terminologyService.propertyNoun()).toBe('restaurant');
      expect(terminologyService.unitNoun()).toBe('table');
      expect(terminologyService.unitsNoun()).toBe('tables');
      expect(terminologyService.bookingAction()).toBe('Book a table');
      expect(terminologyService.backLinkText()).toBe('Back to restaurant ↗');
      expect(terminologyService.primaryMetricLabel()).toBe('TABLE OCCUPANCY');
    });
  });
});
