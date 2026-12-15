import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MemberStoreService } from '@org/member-data-access';
import { ApiError, apiRequest } from '@org/shared-api-client';
import { AuthService } from '@org/shared-auth';
import { MemberFeatureBookings } from './member-feature-bookings';

jest.mock('@org/shared-api-client', () => ({
  ...jest.requireActual('@org/shared-api-client'), apiRequest: jest.fn(),
}));

describe('MemberFeatureBookings', () => {
  let component: MemberFeatureBookings;
  let fixture: ComponentFixture<MemberFeatureBookings>;
  const request = jest.mocked(apiRequest);
  const stay = {
    id: 'booking-uuid', reference: 'SH-001', roomTitle: 'Suite', roomNumber: '12',
    checkIn: '2026-05-10', checkOut: '2026-05-11', version: 3, status: 'checked_in',
    totalMinor: 450000, adults: 2, children: 0, nights: 1,
  };
  const ended = { ...stay, status: 'checked_out', version: 4 };

  beforeEach(async () => {
    request.mockReset().mockResolvedValueOnce({ items: [], nextCursor: null });
    await TestBed.configureTestingModule({
      imports: [MemberFeatureBookings],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { currentUser: () => ({ id: 'me' }), isAuthenticated: () => false } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberFeatureBookings);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('links via POST, confirms checkout once, then moves the stay to Past', async () => {
    request.mockResolvedValueOnce(stay).mockResolvedValueOnce(ended);
    component.linkCode.set(' ABCD-2345-EFGH ');
    await component.linkStay();
    expect(request).toHaveBeenLastCalledWith(expect.anything(), {
      method: 'POST', url: '/api/v1/member/bookings/link',
      body: { code: 'ABCD-2345-EFGH' }, mediaType: 'application/json',
    });
    expect(component.linkCode()).toBe('');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const checkout = Array.from(root.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Check out');
    expect(checkout).toBeDefined();
    checkout?.click();
    fixture.detectChanges();
    expect(root.querySelector('[role=dialog]')?.textContent).toContain('room 12');
    const pending = component.confirmCheckout();
    expect(component.bookings()[0].status).toBe('checked_in');
    await component.confirmCheckout();
    await pending;
    expect(request).toHaveBeenCalledTimes(3);
    expect(request).toHaveBeenLastCalledWith(expect.anything(), {
      method: 'POST', url: '/api/v1/member/bookings/{id}/check-out',
      path: { id: stay.id }, headers: { 'If-Match': '"3"' },
    });
    expect(component.activeTab()).toBe('Past');
    expect(component.filteredBookings()[0]).toMatchObject({ status: 'checked_out', version: 4 });
    fixture.detectChanges();
    expect(root.textContent).toContain('Checked Out');
    expect(root.textContent).not.toContain('Cancel booking');
  });

  it('refreshes after staff checkout without replaying the mutation', async () => {
    const url = '/check-out';
    request.mockResolvedValueOnce({ items: [stay], nextCursor: null })
      .mockRejectedValueOnce(new ApiError(
        { method: 'POST', url }, { url, ok: false, status: 412, statusText: 'stale', body: {} }, 'stale',
      )).mockResolvedValueOnce({ items: [ended], nextCursor: null });
    await component.refreshBookings();
    component.checkingOut.set(component.bookings()[0]);
    await component.confirmCheckout();
    expect(component.error()).toContain('Refresh bookings');
    expect(component.bookings()[0].status).toBe('checked_in');
    await component.refreshBookings();
    expect(component.filteredBookings()).toEqual([]);
    expect(component.lastStay()?.status).toBe('checked_out');
    expect(request.mock.calls.filter(([, opt]) => opt.method === 'POST')).toHaveLength(1);
  });

  it('does not restore a previous member’s linked stay after logout', async () => {
    request.mockResolvedValueOnce(stay);
    component.linkCode.set('ABCD-2345-EFGH');
    const pending = component.linkStay();
    TestBed.inject(MemberStoreService).resetState();
    await pending;
    expect(component.bookings()).toEqual([]);
    expect(component.success()).toBe('');
  });
});
