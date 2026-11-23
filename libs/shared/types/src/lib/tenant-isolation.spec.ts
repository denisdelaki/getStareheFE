import { mockBackend } from '@org/mock-api';
import type { TenantId } from '@org/shared-tenant';

describe('Tenant Isolation Contract & Mock Backend', () => {
  const stareheTenant = 'tenant-starehe' as TenantId;
  const maraTenant = 'tenant-mara' as TenantId;

  beforeEach(() => {
    mockBackend.reset();
  });

  it('R1 & R3: returns isolated data for Starehe House and Mara Haven', () => {
    const stareheOverview = mockBackend.getOverview(stareheTenant);
    const maraOverview = mockBackend.getOverview(maraTenant);

    expect(stareheOverview.kpis[1].value).toBe('KES 428k');
    expect(maraOverview.kpis[1].value).toBe('$4,120');

    expect(mockBackend.getServices(stareheTenant).length).toBe(8);
    expect(mockBackend.getServices(maraTenant).length).toBe(2);
  });

  it('R3: cross-tenant access returns 404', () => {
    // Attempting to query Mara booking with Starehe token tenantId
    expect(() => {
      mockBackend.checkInBooking(stareheTenant, 'BK-MARA-001');
    }).toThrow(/404/);

    // Attempting to query Starehe service with Mara token tenantId
    expect(() => {
      mockBackend.getServiceById(maraTenant, 'srv_1');
    }).toThrow(/404/);
  });

  it('R1: mutation in Tenant A does not mutate Tenant B', () => {
    // Check in Amelia Reed at Starehe House
    const booking = mockBackend.checkInBooking(stareheTenant, 'SH-2026-0482');
    expect(booking.status).toBe('checked_in');

    const stareheRoom204 = mockBackend.getRooms(stareheTenant).find((r) => r.roomNumber === '204');
    expect(stareheRoom204?.status).toBe('Occupied');

    // Mara rooms remain unchanged
    const maraRoom101 = mockBackend.getRooms(maraTenant).find((r) => r.roomNumber === '101');
    expect(maraRoom101?.status).toBe('Occupied'); // initial seed state
    expect(mockBackend.getBookings(maraTenant)[0].status).toBe('confirmed');
  });

  it('R2: publishing a service in Tenant A remains isolated to Tenant A', () => {
    const created = mockBackend.createService(stareheTenant, {
      name: 'Swahili Dhow Sunset Private Cruise',
      category: 'Tours',
      price: 15000,
      availability: 'Daily · 16:30',
      visibility: 'Active',
      status: 'published',
    });

    expect(created.id).toBeTruthy();
    expect(mockBackend.getServices(stareheTenant).some((s) => s.id === created.id)).toBe(true);
    expect(mockBackend.getServices(maraTenant).some((s) => s.id === created.id)).toBe(false);
  });
});
