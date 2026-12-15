import { TestBed } from '@angular/core/testing';
import { ApiService, apiRequest } from '@org/shared-api-client';
import { AuthService } from '@org/shared-auth';
import { AdminDataService } from './admin-data.service';

jest.mock('@org/shared-api-client', () => ({
  ...jest.requireActual('@org/shared-api-client'), apiRequest: jest.fn(),
}));

describe('Front desk stay changes', () => {
  const request = jest.mocked(apiRequest);
  const booking = {
    id: 'stay-id', reference: 'SH-001', status: 'confirmed', roomTypeId: 'suite', version: 1,
    roomNumber: '', guestName: 'Guest', totalMinor: 100000, memberLinked: false,
  };
  const room = {
    id: 'room-id', roomNumber: '12', roomType: { id: 'suite', name: 'Suite' },
    status: 'available', version: 5, notes: '', floor: '1', updatedAt: '',
  };
  let data: AdminDataService;

  beforeEach(async () => {
    request.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: {
        currentUser: () => ({ tenantId: 'acacia' }), isAuthenticated: () => false,
      } }],
    });
    data = TestBed.inject(AdminDataService);
    TestBed.flushEffects();
    jest.spyOn(data, 'refreshAll').mockImplementation(() => undefined);
    jest.spyOn(ApiService, 'apiV1AdminRoomsList').mockResolvedValue([room]);
    jest.spyOn(ApiService, 'apiV1AdminBookingsTimelineList').mockResolvedValue([]);
    request.mockResolvedValueOnce({ items: [], nextCursor: 'next' })
      .mockResolvedValueOnce({ items: [booking], nextCursor: null });
    await data.loadRoomInventory();
    await data.loadStays();
    request.mockClear();
  });

  afterEach(() => jest.restoreAllMocks());

  it('uses UUIDs and the viewed version, then adopts the server room status without a PATCH', async () => {
    const checkedIn = {
      ...booking, roomNumber: '12', version: 2, roomVersion: 6, roomStatus: 'occupied',
      status: 'checked_in', roomId: room.id, linkCode: 'ABCD-2345-EFGH',
    };
    request.mockResolvedValueOnce(checkedIn);
    await data.changeStay(data.bookings()[0], 'check-in', data.rooms()[0].id);
    expect(request).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      path: { id: booking.id }, headers: { 'If-Match': '"1"' }, body: { roomId: room.id },
    }));
    expect(data.bookings()[0]).not.toHaveProperty('linkCode');
    expect(data.rooms()[0].status).toBe('Occupied');
    request.mockResolvedValueOnce({
      ...checkedIn, version: 3, status: 'checked_out', roomVersion: 7, roomStatus: 'cleaning',
    });
    const pending = data.changeStay(data.bookings()[0], 'check-out');
    expect(data.rooms()[0].status).toBe('Occupied');
    await pending;
    expect(request).toHaveBeenLastCalledWith(expect.anything(), {
      method: 'POST', url: '/api/v1/admin/bookings/{id}/check-out',
      path: { id: booking.id }, headers: { 'If-Match': '"2"' },
    });
    expect(request).toHaveBeenCalledTimes(2);
    expect(data.bookings()[0]).toMatchObject({ version: 3, status: 'checked_out' });
    await data.loadRoomInventory();
    expect(data.rooms()[0]).toMatchObject({ version: 7, status: 'Cleaning' });
  });

  it('does not update either resource when the server denies the action', async () => {
    request.mockRejectedValueOnce(new Error('denied'));
    await expect(data.changeStay(data.bookings()[0], 'check-in', room.id)).rejects.toThrow('denied');
    expect(data.rooms()[0].status).toBe('Available');
    expect(data.bookings()[0].version).toBe(1);
    expect(data.refreshAll).not.toHaveBeenCalled();
  });
});
