import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { SegmentedTabsComponent, StatusBadgeComponent, type TabItem } from '@org/hotel-admin-ui';
import type { RoomInventoryItem, RoomStatus } from '@org/shared-types';

@Component({
  selector: 'lib-hotel-admin-feature-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule, SegmentedTabsComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-rooms.html',
  styleUrl: './hotel-admin-feature-rooms.css',
})
export class HotelAdminFeatureRooms {
  private readonly adminData = inject(AdminDataService);

  readonly activeTab = signal<string>('inventory');
  readonly selectedRoom = signal<RoomInventoryItem | null>(null);
  readonly showAddRoomModal = signal<boolean>(false);

  // New Room Form state
  readonly newRoomNumber = signal<string>('');
  readonly newRoomTypeId = signal<string>('');
  readonly newNightlyRate = signal<number>(0);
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

  readonly floorGroups = computed(() => {
    const groups = new Map<string, { key: string; label: string; floor: number; rooms: RoomInventoryItem[] }>();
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
        rateMajor,
        currency: rt.currency || 'KES',
        priceDisplay: rt.priceDisplay || `${rt.currency || 'KES'} ${rateMajor.toLocaleString()}`,
        roomCount: count,
      };
    });
  });

  onTabChange(tabId: string): void {
    this.activeTab.set(tabId);
  }

  selectRoom(room: RoomInventoryItem): void {
    this.selectedRoom.set(room);
  }

  closeRoomModal(): void {
    this.selectedRoom.set(null);
  }

  async updateSelectedRoomStatus(status: RoomStatus): Promise<void> {
    const current = this.selectedRoom();
    if (current) {
      try {
        await this.adminData.updateRoomStatus(current.roomNumber, status);
        this.selectedRoom.set({ ...current, status });
      } catch (error) {
        console.error('Unable to update room status:', error);
      }
    }
  }

  onRoomTypeChange(roomTypeId: string): void {
    this.newRoomTypeId.set(roomTypeId);
    const matched = this.roomTypes().find((rt) => rt.id === roomTypeId);
    if (matched) {
      this.newNightlyRate.set(Math.round((matched.basePriceMinor || 0) / 100));
    }
  }

  openAddRoomModal(): void {
    const firstType = this.roomTypes()[0];
    this.newRoomNumber.set('');
    this.newRoomTypeId.set(firstType?.id ?? '');
    this.newNightlyRate.set(firstType ? Math.round((firstType.basePriceMinor || 0) / 100) : 0);
    this.newFloor.set(1);
    this.newWing.set('');
    this.newStatus.set('Available');
    this.showAddRoomModal.set(true);
  }

  closeAddRoomModal(): void {
    this.showAddRoomModal.set(false);
  }

  submitAddRoom(): void {
    const roomNum = this.newRoomNumber().trim();
    if (!roomNum) return;

    const selectedTypeId = this.newRoomTypeId() || this.roomTypes()[0]?.id || '';
    const selectedType = this.roomTypes().find((rt) => rt.id === selectedTypeId);

    this.adminData.createRoom({
      roomNumber: roomNum,
      roomTypeId: selectedTypeId,
      type: selectedType?.name ?? '',
      nightlyRate: Number(this.newNightlyRate()) || 0,
      status: this.newStatus(),
      nextArrival: 'Available',
      floor: Number(this.newFloor()) || 1,
      wing: this.newWing(),
    });

    this.closeAddRoomModal();
  }
}
