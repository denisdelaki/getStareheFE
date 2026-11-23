import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { SegmentedTabsComponent, StatusBadgeComponent, type TabItem } from '@org/hotel-admin-ui';
import type { RoomInventoryItem, RoomStatus } from '@org/shared-types';

@Component({
  selector: 'lib-hotel-admin-feature-rooms',
  standalone: true,
  imports: [CommonModule, SegmentedTabsComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-rooms.html',
  styleUrl: './hotel-admin-feature-rooms.css',
})
export class HotelAdminFeatureRooms {
  private readonly adminData = inject(AdminDataService);

  readonly activeTab = signal<string>('inventory');
  readonly selectedRoom = signal<RoomInventoryItem | null>(null);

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
}
