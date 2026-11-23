import { TestBed } from '@angular/core/testing';
import { AdminDataService } from './admin-data.service';
import { mockBackend } from '@org/mock-api';
import { AuthService } from '@org/shared-auth';
import type { TenantId } from '@org/shared-tenant';

describe('Cross-Tenant Data Isolation and Cross-App Wiring (R1, R2, R3)', () => {
  beforeEach(() => {
    mockBackend.reset();
  });

  describe('Rule R1: Tenant Activity Isolation', () => {
    it('customer bookings in tenant-starehe appear only in starehe admin dashboard, never in mara', () => {
      const stareheBookings = mockBackend.getBookings('tenant-starehe' as TenantId);
      const maraBookings = mockBackend.getBookings('tenant-mara' as TenantId);

      // Starehe has Amelia Reed's booking
      expect(stareheBookings.some((b) => b.guestName === 'Amelia Reed')).toBe(true);
      // Mara never sees Amelia Reed's booking
      expect(maraBookings.some((b) => b.guestName === 'Amelia Reed')).toBe(false);

      // Mara has Sarah Jenkins
      expect(maraBookings.some((b) => b.guestName === 'Sarah Jenkins')).toBe(true);
      // Starehe never sees Sarah Jenkins
      expect(stareheBookings.some((b) => b.guestName === 'Sarah Jenkins')).toBe(false);
    });

    it('customer kitchen orders are strictly isolated between tenants', () => {
      const stareheOrders = mockBackend.getKitchenOrders('tenant-starehe' as TenantId);
      const maraOrders = mockBackend.getKitchenOrders('tenant-mara' as TenantId);

      expect(stareheOrders.some((o) => o.orderNumber === '#1048')).toBe(true);
      expect(maraOrders.some((o) => o.orderNumber === '#1048')).toBe(false);

      expect(maraOrders.some((o) => o.orderNumber === '#501')).toBe(true);
      expect(stareheOrders.some((o) => o.orderNumber === '#501')).toBe(false);
    });
  });

  describe('Rule R2: Catalog & Publishing Isolation', () => {
    it('publishing a service in tenant-starehe does not publish or affect tenant-mara', () => {
      const stareheServicesBefore = mockBackend.getServices('tenant-starehe' as TenantId).length;
      const maraServicesBefore = mockBackend.getServices('tenant-mara' as TenantId).length;

      const created = mockBackend.createService('tenant-starehe' as TenantId, {
        name: 'Private Sunset Dhow for Two',
        category: 'Tours',
        price: 12000,
        availability: 'Daily · 16:30',
        status: 'published',
        visibility: 'Active',
      });

      expect(created.tenantId).toBe('tenant-starehe');

      const stareheServicesAfter = mockBackend.getServices('tenant-starehe' as TenantId);
      const maraServicesAfter = mockBackend.getServices('tenant-mara' as TenantId);

      expect(stareheServicesAfter.length).toBe(stareheServicesBefore + 1);
      expect(maraServicesAfter.length).toBe(maraServicesBefore);
      expect(maraServicesAfter.some((s) => s.id === created.id)).toBe(false);
    });

    it('brand customization in starehe does not mutate mara branding', () => {
      const maraBefore = mockBackend.getBrandSettings('tenant-mara' as TenantId);
      expect(maraBefore.propertyName).toBe('Mara Haven');

      mockBackend.updateBrandSettings('tenant-starehe' as TenantId, {
        propertyName: 'Starehe Luxury Retreat',
        primaryColor: '#000000',
      });

      const stareheAfter = mockBackend.getBrandSettings('tenant-starehe' as TenantId);
      const maraAfter = mockBackend.getBrandSettings('tenant-mara' as TenantId);

      expect(stareheAfter.propertyName).toBe('Starehe Luxury Retreat');
      expect(maraAfter.propertyName).toBe('Mara Haven');
    });
  });

  describe('Rule R3: Cross-Tenant 404 Security Enforcement', () => {
    it('throws 404 error when querying an ID belonging to another tenant', () => {
      // Service srv_1 belongs to starehe
      expect(() => {
        mockBackend.getServiceById('tenant-mara' as TenantId, 'srv_1');
      }).toThrow('404');

      // Booking SH-2026-0482 belongs to starehe
      expect(() => {
        mockBackend.checkInBooking('tenant-mara' as TenantId, 'SH-2026-0482');
      }).toThrow('404');
    });
  });

  describe('AdminDataService reactive tenant switching', () => {
    it('switches signals cleanly when staff tenant context changes', () => {
      TestBed.configureTestingModule({
        providers: [AdminDataService, AuthService],
      });

      const auth = TestBed.inject(AuthService);
      const adminData = TestBed.inject(AdminDataService);

      // Login as Starehe staff
      auth.loginAsStaff({ tenantId: 'tenant-starehe' as TenantId });
      adminData.refreshAll();

      expect(adminData.brandConfig().propertyName).toBe('Starehe House');
      expect(adminData.overview().kpis[0].value).toBe('84%');

      // Switch to Mara staff
      auth.loginAsStaff({ tenantId: 'tenant-mara' as TenantId });
      adminData.refreshAll();

      expect(adminData.brandConfig().propertyName).toBe('Mara Haven');
      expect(adminData.overview().kpis[0].value).toBe('92%');
    });
  });
});
