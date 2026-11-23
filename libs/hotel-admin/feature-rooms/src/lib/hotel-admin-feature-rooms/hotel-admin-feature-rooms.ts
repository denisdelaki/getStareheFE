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
  readonly newRoomType = signal<string>('The Ocean Suite');
  readonly newNightlyRate = signal<number>(45000);
  readonly newFloor = signal<number>(2);
  readonly newWing = signal<string>('Ocean Wing');
  readonly newStatus = signal<RoomStatus>('Available');

  readonly tabs: TabItem[] = [
    { id: 'inventory', label: 'Room inventory' },
    { id: 'floor-plan', label: 'Floor plan' },
    { id: 'rate-calendar', label: 'Rate calendar' },
  ];

  readonly rooms = this.adminData.rooms;

  // Ocean wing floor 2 rooms
  readonly oceanWingRooms = computed(() => {
    return this.rooms().filter((r) => r.floor === 2 || r.roomNumber.startsWith('20'));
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

  updateSelectedRoomStatus(status: RoomStatus): void {
    const current = this.selectedRoom();
    if (current) {
      this.adminData.updateRoomStatus(current.roomNumber, status);
      this.selectedRoom.set({ ...current, status });
    }
  }

  openAddRoomModal(): void {
    this.newRoomNumber.set('');
    this.newRoomType.set('The Ocean Suite');
    this.newNightlyRate.set(45000);
    this.newFloor.set(2);
    this.newWing.set('Ocean Wing');
    this.newStatus.set('Available');
    this.showAddRoomModal.set(true);
  }

  closeAddRoomModal(): void {
    this.showAddRoomModal.set(false);
  }

  submitAddRoom(): void {
    const roomNum = this.newRoomNumber().trim();
    if (!roomNum) return;

    this.adminData.createRoom({
      roomNumber: roomNum,
      type: this.newRoomType(),
      nightlyRate: Number(this.newNightlyRate()) || 45000,
      status: this.newStatus(),
      nextArrival: 'Available',
      floor: Number(this.newFloor()) || 1,
      wing: this.newWing(),
    });

    this.closeAddRoomModal();
  }
}
