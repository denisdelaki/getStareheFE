import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminDataService, hasRoomVersion, type AdminInventoryRoom } from '@org/hotel-admin-data-access';
import { SegmentedTabsComponent, StatusBadgeComponent, type TabItem } from '@org/hotel-admin-ui';
import { ApiError } from '@org/shared-api-client';
import type { RoomStatus } from '@org/shared-types';

function saveMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    const detail = error.body?.error;
    return detail?.fields?.[0]?.message || detail?.message || fallback;
  }
  return fallback;
}

@Component({
  selector: 'lib-hotel-admin-feature-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule, SegmentedTabsComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:focus)': 'refreshInventory()' },
  templateUrl: './hotel-admin-feature-rooms.html',
  styleUrl: './hotel-admin-feature-rooms.css',
})
export class HotelAdminFeatureRooms implements OnInit {
  private readonly adminData = inject(AdminDataService);

  readonly activeTab = signal<string>('inventory');
  readonly selectedRoom = signal<AdminInventoryRoom | null>(null);
  readonly statusPending = signal(false);
  readonly statusError = signal('');
  readonly needsRoomRefresh = signal(false);
  readonly inventoryError = signal('');
  private refreshingInventory = false;
  readonly showAddRoomModal = signal<boolean>(false);
  readonly savingRoom = signal(false);
  readonly roomError = signal('');

  readonly typeName = signal('');
  readonly typeDescription = signal('');
  readonly typeRate = signal<number | null>(null);
  readonly publishType = signal(false);
  readonly savingType = signal(false);
  readonly typeError = signal('');
  readonly typeSuccess = signal('');
  readonly validType = computed(() => {
    const rate = this.typeRate();
    return !!this.typeName().trim() && this.typeName().trim().length <= 255 &&
      !!this.typeDescription().trim() && rate !== null && rate > 0 &&
      Number.isInteger(rate) && Number.isSafeInteger(rate * 100);
  });

  // New Room Form state
  readonly newRoomNumber = signal<string>('');
  readonly newRoomTypeId = signal<string>('');
  readonly newFloor = signal<number>(1);
  readonly newWing = signal<string>('');
  readonly newStatus = signal<RoomStatus>('Available');

  readonly tabs: TabItem[] = [
    { id: 'inventory', label: 'Room inventory' },
    { id: 'floor-plan', label: 'Floor plan' },
    { id: 'rate-calendar', label: 'Rate calendar' },
  ];

  readonly rooms = this.adminData.rooms;
  readonly roomTypes = this.adminData.roomTypes;
  readonly canCreateRoomType = this.adminData.canCreateRoomType;
  readonly roomTypesLoading = this.adminData.roomTypesLoading;
  readonly roomTypesError = this.adminData.roomTypesError;
  readonly selectedType = computed(() =>
    this.roomTypes().find(type => type.id === this.newRoomTypeId()),
  );

  readonly floorGroups = computed(() => {
    const groups = new Map<string, { key: string; label: string; floor: number; rooms: AdminInventoryRoom[] }>();
    for (const room of this.rooms()) {
      const floorNum = Number(room.floor) || 1;
      const wing = (room.wing || '').trim();
      const key = `${floorNum}::${wing.toLowerCase()}`;
      const label = wing ? `Floor ${floorNum} · ${wing}` : `Floor ${floorNum}`;
      const existing = groups.get(key);
      if (existing) {
        existing.rooms.push(room);
      } else {
        groups.set(key, { key, label, floor: floorNum, rooms: [room] });
      }
    }
    return Array.from(groups.values()).sort((a, b) => a.floor - b.floor || a.label.localeCompare(b.label));
  });

  readonly roomTypeRates = computed(() => {
    const allRooms = this.rooms();
    return this.roomTypes().map((rt) => {
      const count = allRooms.filter(
        (r) => (r.type || '').toLowerCase() === (rt.name || '').toLowerCase(),
      ).length;
      const rateMajor = Math.round((rt.basePriceMinor || 0) / 100);
      return {
        id: rt.id,
        name: rt.name,
        description: rt.description,
        isPublished: rt.isPublished,
        rateMajor,
        currency: rt.currency || 'KES',
        priceDisplay: rt.priceDisplay || `${rt.currency || 'KES'} ${rateMajor.toLocaleString()}`,
        roomCount: count,
      };
    });
  });

  constructor() {
    interval(30000).pipe(takeUntilDestroyed()).subscribe(() => {
      if (document.visibilityState === 'visible') void this.refreshInventory();
    });
  }

  ngOnInit(): void {
    void this.refreshInventory();
  }

  async refreshInventory(): Promise<void> {
    if (this.refreshingInventory || this.statusPending()) return;
    this.refreshingInventory = true;
    try {
      await this.adminData.loadRoomInventory();
      this.inventoryError.set('');
    } catch (error) {
      this.inventoryError.set(saveMessage(error, 'Could not refresh room statuses.'));
    } finally {
      this.refreshingInventory = false;
    }
  }

  onTabChange(tabId: string): void {
    this.activeTab.set(tabId);
  }

  selectRoom(room: AdminInventoryRoom): void {
    this.selectedRoom.set(room);
    const missingVersion = !hasRoomVersion(room);
    this.needsRoomRefresh.set(missingVersion);
    this.statusError.set(missingVersion ? 'Refresh this room before changing its status.' : '');
  }

  closeRoomModal(): void {
    this.selectedRoom.set(null);
  }

  async updateSelectedRoomStatus(status: RoomStatus): Promise<void> {
    const current = this.selectedRoom();
    if (!current || this.statusPending() || this.needsRoomRefresh()) return;
    this.statusPending.set(true);
    this.statusError.set('');
    try {
      const saved = await this.adminData.updateRoomStatus(current, status);
      if (this.selectedRoom() === current) this.selectRoom(saved);
    } catch (error) {
      if (this.selectedRoom() !== current) return;
      if (error instanceof ApiError && (error.status === 412 || error.status === 428)) {
        this.needsRoomRefresh.set(true);
        this.statusError.set(error.status === 412
          ? 'Someone else updated this room. Refresh to see its current status before making another change.'
          : 'Refresh this room before changing its status.');
      } else {
        this.statusError.set(saveMessage(error, 'Could not update the room status. Please try again.'));
      }
    } finally {
      this.statusPending.set(false);
    }
  }

  async refreshSelectedRoom(): Promise<void> {
    const current = this.selectedRoom();
    if (!current || this.statusPending()) return;
    this.statusPending.set(true);
    try {
      const rooms = await this.adminData.loadRoomInventory();
      if (this.selectedRoom() !== current) return;
      const refreshed = rooms.find(room => room.id === current.id);
      if (refreshed) {
        this.selectRoom(refreshed);
      } else {
        this.statusError.set('Room not found in the latest inventory. Close this dialog and check the room list.');
      }
    } catch (error) {
      if (this.selectedRoom() === current) {
        this.statusError.set(saveMessage(error, 'Could not refresh this room. Please try again.'));
      }
    } finally {
      this.statusPending.set(false);
    }
  }

  retryRoomTypes(): void {
    void this.adminData.loadRoomTypes();
  }

  openAddRoomType(dialog: HTMLDialogElement): void {
    this.typeName.set('');
    this.typeDescription.set('');
    this.typeRate.set(null);
    this.publishType.set(false);
    this.typeError.set('');
    this.typeSuccess.set('');
    dialog.showModal();
  }

  async submitAddRoomType(dialog: HTMLDialogElement): Promise<void> {
    if (this.savingType()) return;
    const rate = this.typeRate();
    if (!this.validType() || rate === null) {
      this.typeError.set('Enter a name, description and positive nightly rate in whole KES.');
      return;
    }
    this.savingType.set(true);
    this.typeError.set('');
    try {
      const created = await this.adminData.createRoomType({
        name: this.typeName().trim(),
        description: this.typeDescription().trim(),
        basePriceMinor: rate * 100,
        isPublished: this.publishType(),
      });
      if (this.showAddRoomModal()) {
        this.newRoomTypeId.set(created.id);
        this.roomError.set('');
      }
      this.typeSuccess.set(`${created.name} added ${created.isPublished ? 'and published' : 'as a draft'}.`);
      dialog.close();
    } catch (error) {
      this.typeError.set(saveMessage(error, 'Could not save the room type. Please try again.'));
    } finally {
      this.savingType.set(false);
    }
  }

  openAddRoomModal(): void {
    const firstType = this.roomTypes()[0];
    this.roomError.set('');
    this.newRoomNumber.set('');
    this.newRoomTypeId.set(firstType?.id ?? '');
    this.newFloor.set(1);
    this.newWing.set('');
    this.newStatus.set('Available');
    this.showAddRoomModal.set(true);
  }

  closeAddRoomModal(): void {
    if (!this.savingRoom()) this.showAddRoomModal.set(false);
  }

  async submitAddRoom(): Promise<void> {
    if (this.savingRoom()) return;
    const roomNum = this.newRoomNumber().trim();
    const type = this.selectedType();
    if (!roomNum || !type) {
      this.roomError.set('Enter a room number and choose a room type.');
      return;
    }
    this.roomError.set('');
    this.savingRoom.set(true);
    try {
      await this.adminData.createRoom({
        roomNumber: roomNum,
        roomTypeId: type.id,
        status: this.newStatus(),
        floor: Number(this.newFloor()) || 1,
        wing: this.newWing(),
      });
      this.showAddRoomModal.set(false);
    } catch (error) {
      this.roomError.set(saveMessage(error, 'Could not save the room. Please try again.'));
    } finally {
      this.savingRoom.set(false);
    }
  }
}
