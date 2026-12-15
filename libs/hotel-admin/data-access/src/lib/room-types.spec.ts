import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { apiRequest } from '@org/shared-api-client';
import { AuthService } from '@org/shared-auth';
import { AdminDataService } from './admin-data.service';

jest.mock('@org/shared-api-client', () => ({
  ...jest.requireActual('@org/shared-api-client'),
  apiRequest: jest.fn(),
}));

describe('Admin room types', () => {
  const request = jest.mocked(apiRequest);
  const user = signal({ tenantId: 'acacia' });
  const input = {
    name: 'Garden Suite', description: 'Private terrace', basePriceMinor: 875000, isPublished: false,
  };
  const saved = { ...input, id: 'type-id', slug: 'garden-suite', priceDisplay: 'KES 8,750/night' };
  let data: AdminDataService;

  beforeEach(() => {
    request.mockReset();
    user.set({ tenantId: 'acacia' });
    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: { currentUser: user, isAuthenticated: () => false } }],
    });
    data = TestBed.inject(AdminDataService);
    TestBed.flushEffects();
  });

  it('loads each cursor page and respects the server creation permission', async () => {
    request.mockResolvedValueOnce({ items: [saved], nextCursor: 'page2', canCreate: true })
      .mockResolvedValueOnce({ items: [{ id: 'older' }], nextCursor: null, canCreate: true });
    await data.loadRoomTypes();
    expect(request).toHaveBeenLastCalledWith(expect.anything(), {
      method: 'GET', url: '/api/v1/admin/rooms/types', query: { cursor: 'page2', limit: 100 },
    });
    expect(data.roomTypes().map(type => type.id)).toEqual(['type-id', 'older']);
    expect(data.canCreateRoomType()).toBe(true);
  });

  it('uses the returned type, not an optimistic ID or a stale list response', async () => {
    let resolveList!: (value: unknown) => void;
    const pending = new Promise(resolve => { resolveList = resolve; });
    request.mockResolvedValueOnce(pending).mockResolvedValueOnce(saved);
    const loading = data.loadRoomTypes();
    await data.createRoomType(input);
    expect(request).toHaveBeenLastCalledWith(expect.anything(), {
      method: 'POST', url: '/api/v1/admin/rooms/types', mediaType: 'application/json', body: input,
    });
    resolveList({ items: [], nextCursor: null, canCreate: true });
    await loading;
    expect(data.roomTypes()).toEqual([saved]);
  });

  it('does not insert a rejected save or a response belonging to the previous property', async () => {
    request.mockRejectedValueOnce(new Error('duplicate')).mockResolvedValueOnce(saved);
    await expect(data.createRoomType(input)).rejects.toThrow('duplicate');
    const creating = data.createRoomType(input);
    user.set({ tenantId: 'another-property' });
    await expect(creating).rejects.toThrow('active property changed');
    expect(data.roomTypes()).toEqual([]);
  });
});
