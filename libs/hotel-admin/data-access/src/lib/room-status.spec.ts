import { TestBed } from '@angular/core/testing';
import { ApiService, apiRequest, type AdminRoomListItem } from '@org/shared-api-client';
import { AuthService } from '@org/shared-auth';
import { AdminDataService } from './admin-data.service';

jest.mock('@org/shared-api-client', () => ({
  ...jest.requireActual('@org/shared-api-client'),
  apiRequest: jest.fn(),
}));

describe('Room status updates', () => {
  const request = jest.mocked(apiRequest);
  const room: AdminRoomListItem = {
    id: 'unit-12', roomNumber: '12', status: 'available', version: 4,
    floor: '1', notes: '', roomType: { name: 'Suite', basePriceMinor: 875000 }, updatedAt: '',
  };
  let data: AdminDataService;

  beforeEach(() => {
    request.mockReset();
    TestBed.configureTestingModule({
      providers: [{
        provide: AuthService,
        useValue: { currentUser: () => ({ tenantId: 'acacia' }), isAuthenticated: () => false },
      }],
    });
    data = TestBed.inject(AdminDataService);
    TestBed.flushEffects();
    jest.spyOn(data, 'refreshAll').mockImplementation(() => undefined);
    jest.spyOn(ApiService, 'apiV1AdminRoomsList').mockResolvedValue([room]);
  });

  afterEach(() => jest.restoreAllMocks());

  it('sends the quoted room version and uses the server response for the next change', async () => {
    const [selected] = await data.loadRoomInventory();
    request.mockResolvedValueOnce({ ...room, version: 5, status: 'cleaning' })
      .mockResolvedValueOnce({ ...room, version: 6, status: 'available' });
    const saved = await data.updateRoomStatus(selected, 'Cleaning');
    expect(request).toHaveBeenCalledWith(expect.anything(), {
      method: 'PATCH',
      url: '/api/v1/admin/rooms/{roomNumber}/status',
      path: { roomNumber: '12' },
      headers: { 'If-Match': '"4"' },
      body: { status: 'cleaning' },
      mediaType: 'application/json',
    });
    expect(saved).toMatchObject({ status: 'Cleaning', version: 5 });
    await data.loadRoomInventory();
    expect(data.rooms()[0]).toEqual(saved);
    await data.updateRoomStatus(saved, 'Available');
    expect(request).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({
      headers: { 'If-Match': '"5"' },
    }));
  });

  it('uses the version the staff member saw even if a background refresh loaded a newer one', async () => {
    const [selected] = await data.loadRoomInventory();
    jest.mocked(ApiService.apiV1AdminRoomsList).mockResolvedValue([{ ...room, version: 7, status: 'occupied' }]);
    await data.loadRoomInventory();
    request.mockRejectedValueOnce(new Error('Precondition failed'));
    await expect(data.updateRoomStatus(selected, 'Cleaning')).rejects.toThrow('Precondition failed');
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      headers: { 'If-Match': '"4"' },
    }));
    expect(data.rooms()[0]).toMatchObject({ version: 7, status: 'Occupied' });
  });

  it('never issues an unversioned or wildcard write', async () => {
    const [selected] = await data.loadRoomInventory();
    await expect(data.updateRoomStatus({ ...selected, version: 0 }, 'Cleaning')).rejects.toThrow('Refresh');
    expect(request).not.toHaveBeenCalled();
  });
});
