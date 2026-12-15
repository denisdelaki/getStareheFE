import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureRooms } from './hotel-admin-feature-rooms';
import { AdminDataService, type AdminInventoryRoom } from '@org/hotel-admin-data-access';
import { ApiError, type AdminRoomType } from '@org/shared-api-client';

describe('HotelAdminFeatureRooms', () => {
  let component: HotelAdminFeatureRooms;
  let fixture: ComponentFixture<HotelAdminFeatureRooms>;
  let dialog: HTMLDialogElement;
  const room: AdminInventoryRoom = {
    id: 'unit-204', version: 6, notes: '',
    roomNumber: '204', type: 'Suite', nightlyRate: 8750, floor: 2,
    wing: 'Ocean', status: 'Available', nextArrival: '',
  };
  const garden: AdminRoomType = {
    id: 'garden', name: 'Garden Suite', slug: 'garden-suite', description: 'Private terrace',
    basePriceMinor: 875000, currency: 'KES', priceDisplay: 'KES 8,750/night',
    baseOccupancy: 2, maxOccupancy: 2, isPublished: false, version: 1, createdAt: '', updatedAt: '',
  };
  const data = {
    rooms: signal([room]),
    roomTypes: signal<AdminRoomType[]>([]),
    roomTypesLoading: signal(false),
    roomTypesError: signal(''),
    canCreateRoomType: signal(true),
    createRoomType: jest.fn(),
    createRoom: jest.fn(),
    updateRoomStatus: jest.fn(),
    loadRoomInventory: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    data.roomTypes.set([]);
    data.canCreateRoomType.set(true);
    data.createRoomType.mockImplementation(async (input: Partial<AdminRoomType>) => {
      const created = { ...garden, ...input };
      data.roomTypes.update(types => [created, ...types]);
      return created;
    });
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureRooms],
      providers: [{ provide: AdminDataService, useValue: data }],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureRooms);
    component = fixture.componentInstance;
    fixture.detectChanges();
    dialog = fixture.nativeElement.querySelector('dialog');
    dialog.showModal = jest.fn();
    dialog.close = jest.fn();
    await fixture.whenStable();
  });

  function fillType(): void {
    component.typeName.set(' Garden Suite ');
    component.typeDescription.set(' Private terrace ');
    component.typeRate.set(8750);
  }

  it('groups inventory by wing and floor', () => {
    expect(component.floorGroups()[0]).toMatchObject({ label: 'Floor 2 · Ocean', rooms: [room] });
  });

  it('updates room status after the request succeeds', async () => {
    const saved = { ...room, status: 'Cleaning', version: 7 };
    data.updateRoomStatus.mockResolvedValueOnce(saved);
    component.selectRoom(room);
    const pending = component.updateSelectedRoomStatus('Cleaning');
    expect(component.selectedRoom()).toEqual(room);
    await component.updateSelectedRoomStatus('Maintenance');
    expect(data.updateRoomStatus).toHaveBeenCalledTimes(1);
    await pending;
    expect(data.updateRoomStatus).toHaveBeenCalledWith(room, 'Cleaning');
    expect(component.selectedRoom()).toEqual(saved);
  });

  it.each([412, 428])('offers a refresh without replaying a rejected PATCH (%i)', async status => {
    const url = '/api/v1/admin/rooms/204/status';
    data.updateRoomStatus.mockRejectedValueOnce(new ApiError(
      { url, method: 'PATCH' },
      { url, ok: false, status, statusText: 'Precondition error', body: {} },
      'Precondition error',
    ));
    const latest = { ...room, status: 'Occupied', version: 8 };
    data.loadRoomInventory.mockResolvedValueOnce([latest]);
    component.selectRoom(room);
    await component.updateSelectedRoomStatus('Cleaning');
    fixture.detectChanges();
    expect(component.selectedRoom()).toBe(room);
    expect(fixture.nativeElement.textContent).toContain('Refresh room');
    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBe(true);
    await component.updateSelectedRoomStatus('Maintenance');
    await component.refreshSelectedRoom();
    expect(data.updateRoomStatus).toHaveBeenCalledTimes(1);
    expect(component.selectedRoom()).toEqual(latest);
    expect(component.needsRoomRefresh()).toBe(false);
    expect(component.statusError()).toBe('');
    data.updateRoomStatus.mockResolvedValueOnce({ ...latest, status: 'Cleaning', version: 9 });
    await component.updateSelectedRoomStatus('Cleaning');
    expect(data.updateRoomStatus).toHaveBeenLastCalledWith(latest, 'Cleaning');
  });

  it('requires a refresh when the version is unavailable and keeps failed refreshes actionable', async () => {
    component.selectRoom({ ...room, version: 0 });
    await component.updateSelectedRoomStatus('Cleaning');
    expect(data.updateRoomStatus).not.toHaveBeenCalled();
    data.loadRoomInventory.mockRejectedValueOnce(new Error('offline'));
    await component.refreshSelectedRoom();
    expect(component.statusError()).toContain('Could not refresh');
    expect(component.needsRoomRefresh()).toBe(true);
    expect(component.statusPending()).toBe(false);
  });

  it('saves a draft from the page header, then shows the new type and rate', async () => {
    const header: HTMLElement = fixture.nativeElement;
    header.querySelector('button')?.click();
    expect(dialog.showModal).toHaveBeenCalled();
    expect(component.publishType()).toBe(false);
    fillType();
    await component.submitAddRoomType(dialog);
    expect(data.createRoomType).toHaveBeenCalledWith({
      name: 'Garden Suite', description: 'Private terrace', basePriceMinor: 875000, isPublished: false,
    });
    expect(dialog.close).toHaveBeenCalled();
    component.onTabChange('rate-calendar');
    fixture.detectChanges();
    expect(header.textContent).toContain('Private terrace');
    expect(header.textContent).toContain('KES 8,750/night');
    component.openAddRoomModal();
    expect(component.selectedType()?.id).toBe('garden');
  });

  it('creates and selects a type without resetting an in-progress room', async () => {
    component.openAddRoomModal();
    component.newRoomNumber.set('101');
    component.newWing.set('East');
    await component.submitAddRoom();
    expect(data.createRoom).not.toHaveBeenCalled();
    expect(component.showAddRoomModal()).toBe(true);
    component.openAddRoomType(dialog);
    fillType();
    component.publishType.set(true);
    const pending = component.submitAddRoomType(dialog);
    await component.submitAddRoomType(dialog);
    await pending;
    expect(data.createRoomType).toHaveBeenCalledTimes(1);
    expect(component.selectedType()?.isPublished).toBe(true);
    expect(component.newRoomTypeId()).toBe('garden');
    data.createRoom.mockRejectedValueOnce(new Error('offline'));
    await component.submitAddRoom();
    expect(component.showAddRoomModal()).toBe(true);
    expect(component.roomError()).toBeTruthy();
    await component.submitAddRoom();
    expect(data.createRoom).toHaveBeenCalledWith(expect.objectContaining({
      roomNumber: '101', roomTypeId: 'garden', wing: 'East',
    }));
    expect(component.showAddRoomModal()).toBe(false);
  });

  it('rejects blank fields and invalid nightly rates before submitting', async () => {
    fillType();
    component.typeDescription.set(' ');
    await component.submitAddRoomType(dialog);
    fillType();
    component.typeName.set('  ');
    await component.submitAddRoomType(dialog);
    fillType();
    for (const rate of [null, 0, -1, 3500.5, Number.MAX_SAFE_INTEGER]) {
      component.typeRate.set(rate);
      await component.submitAddRoomType(dialog);
    }
    expect(data.createRoomType).not.toHaveBeenCalled();
    expect(dialog.close).not.toHaveBeenCalled();
  });

  it('retains the form and displays the backend message on rejection', async () => {
    const message = 'You do not have permission to perform this action.';
    data.createRoomType.mockRejectedValueOnce(new ApiError(
      { method: 'POST', url: '/api/v1/admin/rooms/types' },
      {
        url: '/api/v1/admin/rooms/types', ok: false, status: 403, statusText: 'Forbidden',
        body: { error: { code: 'PERMISSION_DENIED', message } },
      },
      'Forbidden',
    ));
    fillType();
    await component.submitAddRoomType(dialog);
    expect(component.typeError()).toBe(message);
    expect(component.typeRate()).toBe(8750);
    expect(component.typeName()).toBe(' Garden Suite ');
    expect(component.savingType()).toBe(false);
    expect(dialog.close).not.toHaveBeenCalled();
  });

  it('hides both creation controls for read-only staff', () => {
    data.canCreateRoomType.set(false);
    component.openAddRoomModal();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('+ Add room type');
  });
});
