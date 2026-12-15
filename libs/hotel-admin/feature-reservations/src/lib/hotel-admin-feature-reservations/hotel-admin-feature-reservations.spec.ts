import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureReservations } from './hotel-admin-feature-reservations';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { ApiError } from '@org/shared-api-client';
import type { BookingRecord } from '@org/shared-types';
import type { TenantId } from '@org/shared-tenant';

describe('HotelAdminFeatureReservations', () => {
  let component: HotelAdminFeatureReservations;
  let fixture: ComponentFixture<HotelAdminFeatureReservations>;
  const stay: BookingRecord = {
    id: 'stay-id', reference: 'SH-2026-0482', guestName: 'Amelia Reed', tenantId: 'acacia' as TenantId,
    roomTitle: 'Suite', roomTypeId: 'suite', roomNumber: '12', status: 'checked_in',
    version: 2, checkIn: '2026-05-10', checkOut: '2026-05-11', nights: 1, adults: 1,
    amount: 5000, paymentStatus: 'Paid',
  };
  const data = {
    bookings: signal([stay]), timeline: signal([]), roomTypes: signal([]),
    rooms: signal([
      { id: 'unit-12', roomNumber: '12', roomTypeId: 'suite', status: 'Available' },
      { id: 'unit-13', roomNumber: '13', roomTypeId: 'suite', status: 'Cleaning' },
      { id: 'unit-14', roomNumber: '14', roomTypeId: 'single', status: 'Available' },
    ]),
    loadStays: jest.fn(), loadRoomInventory: jest.fn(), changeStay: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    data.bookings.set([stay]);
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureReservations],
      providers: [{ provide: AdminDataService, useValue: data }],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureReservations);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  function button(text: string): HTMLButtonElement | undefined {
    const root: HTMLElement = fixture.nativeElement;
    return Array.from(root.querySelectorAll('button')).find(b => b.textContent?.trim() === text);
  }

  it.each(['table', 'timeline'])('confirms checkout once in %s and retires the action', async tab => {
    component.onTabChange(tab);
    fixture.detectChanges();
    button('Check out')?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Cleaning');
    expect(data.changeStay).not.toHaveBeenCalled();
    const saved = { ...stay, version: 3, status: 'checked_out' as const };
    data.changeStay.mockResolvedValueOnce(saved);
    const pending = component.confirmStay();
    await component.confirmStay();
    expect(data.changeStay).toHaveBeenCalledTimes(1);
    expect(data.changeStay).toHaveBeenCalledWith(stay, 'check-out', undefined);
    await pending;
    data.bookings.set([saved]);
    fixture.detectChanges();
    expect(button('Check out')).toBeUndefined();
    expect(fixture.nativeElement.textContent).toContain('Checked Out');
    expect(component.success()).toContain('Room 12 is now Cleaning');
  });

  it('assigns only an available matching room and temporarily shows the code', async () => {
    const booking = { ...stay, roomNumber: '', status: 'confirmed' as const, version: 1 };
    data.bookings.set([booking]);
    fixture.detectChanges();
    expect(button('Check out')).toBeUndefined();
    button('Check in')?.click();
    expect(component.availableRooms().map(room => room.id)).toEqual(['unit-12']);
    component.roomId.set('unit-12');
    data.changeStay.mockResolvedValueOnce({
      ...stay, linkCode: 'ABCD-2345-EFGH', linkCodeExpiresAt: '2026-05-10T13:30:00Z',
    });
    await component.confirmStay();
    expect(data.changeStay).toHaveBeenCalledWith(booking, 'check-in', 'unit-12');
    data.bookings.set([stay]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('ABCD-2345-EFGH');
    button('Done')?.click();
    expect(component.issuedCode()).toBeNull();
    data.bookings.set([{ ...stay, memberLinked: true }]);
    fixture.detectChanges();
    expect(button('New link code')).toBeUndefined();
  });

  it('requires a refresh after the guest has changed the stay, without replaying checkout', async () => {
    const url = '/check-out';
    data.changeStay.mockRejectedValueOnce(new ApiError(
      { method: 'POST', url }, { url, ok: false, status: 412, statusText: 'stale', body: {} }, 'stale',
    ));
    component.prompt(stay, 'check-out');
    await component.confirmStay();
    expect(component.needsRefresh()).toBe(true);
    expect(component.error()).toContain('Refresh bookings');
    expect(component.success()).toBe('');
    await component.refreshBookings();
    expect(component.needsRefresh()).toBe(false);
    expect(data.changeStay).toHaveBeenCalledTimes(1);
  });
});
