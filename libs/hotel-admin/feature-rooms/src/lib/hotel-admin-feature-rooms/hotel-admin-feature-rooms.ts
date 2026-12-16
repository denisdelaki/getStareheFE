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
import { ApiError, type AdminRoomType } from '@org/shared-api-client';
import type { RoomStatus } from '@org/shared-types';

export interface RoomPhotoEntry {
  readonly name: string;
  readonly data: string;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_ROOM_PHOTOS = 5;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

function saveMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    const detail = error.body?.error;
    return detail?.fields?.[0]?.message || detail?.message || fallback;
  }
  return fallback;
}

function readFilesAsDataUrls(files: File[]): Promise<RoomPhotoEntry[]> {
  return Promise.all(
    files.map(
      (file) =>
        new Promise<RoomPhotoEntry>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              resolve({ name: file.name, data: reader.result });
            } else {
              reject(new Error('Unable to read photo.'));
            }
          };
          reader.onerror = () => reject(new Error('Unable to read photo.'));
          reader.onabort = () => reject(new Error('Photo reading was interrupted.'));
          reader.readAsDataURL(file);
        }),
    ),
  );
}

function existingUrlsToPhotoEntries(urls: readonly string[] | undefined): RoomPhotoEntry[] {
  if (!Array.isArray(urls)) return [];
  return urls
    .filter((u): u is string => typeof u === 'string' && u.length > 0)
    .map((url, idx) => ({
      name: `Photo ${idx + 1}`,
      data: url,
    }));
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

  // Add / Edit Room Modal state
  readonly showAddRoomModal = signal<boolean>(false);
  readonly editingRoom = signal<AdminInventoryRoom | null>(null);
  readonly savingRoom = signal(false);
  readonly roomError = signal('');
  readonly roomPhotos = signal<RoomPhotoEntry[]>([]);
  readonly readingRoomPhotos = signal(false);
  readonly roomPhotoError = signal('');

  // Add / Edit Room Type Dialog state
  readonly editingRoomType = signal<AdminRoomType | null>(null);
  readonly typeName = signal('');
  readonly typeDescription = signal('');
  readonly typeRate = signal<number | null>(null);
  readonly publishType = signal(false);
  readonly savingType = signal(false);
  readonly typeError = signal('');
  readonly typeSuccess = signal('');
  readonly typePhotos = signal<RoomPhotoEntry[]>([]);
  readonly readingTypePhotos = signal(false);
  readonly typePhotoError = signal('');

  readonly validType = computed(() => {
    const rate = this.typeRate();
    return !!this.typeName().trim() && this.typeName().trim().length <= 255 &&
      !!this.typeDescription().trim() && rate !== null && rate > 0 &&
      Number.isInteger(rate) && Number.isSafeInteger(rate * 100);
  });

  // Room Form state (used for both Add and Edit)
  readonly newRoomNumber = signal<string>('');
  readonly newRoomTypeId = signal<string>('');
  readonly newFloor = signal<number>(1);
  readonly newWing = signal<string>('');
  readonly newStatus = signal<RoomStatus>('Available');

  readonly tabs: TabItem[] = [
    { id: 'inventory', label: 'Room inventory' },
    { id: 'floor-plan', label: 'Floor plan' },
    { id: 'rate-calendar', label: 'Room types & rates' },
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
      const matchingRooms = allRooms.filter(
        (r) =>
          r.roomTypeId === rt.id ||
          (r.type || '').toLowerCase() === (rt.name || '').toLowerCase(),
      );
      const count = matchingRooms.length;
      const rateMajor = Math.round((rt.basePriceMinor || 0) / 100);
      const rawImages = Array.isArray((rt as AdminRoomType & { images?: string[] }).images)
        ? ((rt as AdminRoomType & { images?: string[] }).images ?? [])
        : [];
      const statusDisplay =
        (rt as AdminRoomType & { statusDisplay?: string }).statusDisplay ||
        (matchingRooms.some((r) => r.status === 'Available')
          ? 'Available'
          : matchingRooms.some((r) => r.status === 'Occupied')
            ? 'Occupied'
            : matchingRooms[0]?.status || 'Available');
      return {
        raw: rt,
        id: rt.id,
        name: rt.name,
        description: rt.description,
        isPublished: rt.isPublished,
        rateMajor,
        currency: rt.currency || 'KES',
        priceDisplay: rt.priceDisplay || `${rt.currency || 'KES'} ${rateMajor.toLocaleString()}`,
        roomCount: count,
        images: rawImages,
        coverImage: rawImages[0] || '',
        statusDisplay,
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

  roomPreviewImage(room: AdminInventoryRoom): string {
    if (room.images && room.images.length > 0) return room.images[0];
    if (room.roomTypeImages && room.roomTypeImages.length > 0) return room.roomTypeImages[0];
    const rt = this.roomTypes().find(
      (t) => t.id === room.roomTypeId || t.name.toLowerCase() === (room.type || '').toLowerCase(),
    ) as (AdminRoomType & { images?: string[] }) | undefined;
    return rt?.images?.[0] || '';
  }

  roomPhotoCount(room: AdminInventoryRoom): number {
    return room.images?.length ?? 0;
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

  async onTypePhotosSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    input.value = '';
    if (!files.length) return;
    this.typePhotoError.set('');

    if (this.typePhotos().length + files.length > MAX_ROOM_PHOTOS) {
      this.typePhotoError.set(`You can attach up to ${MAX_ROOM_PHOTOS} photos.`);
      return;
    }
    if (files.some((file) => !ALLOWED_IMAGE_TYPES.includes(file.type))) {
      this.typePhotoError.set('Choose JPG, PNG, or WebP images only.');
      return;
    }
    if (files.some((file) => file.size > MAX_PHOTO_BYTES || file.size === 0)) {
      this.typePhotoError.set('Each photo must be non-empty and no larger than 10 MB.');
      return;
    }

    this.readingTypePhotos.set(true);
    try {
      const loaded = await readFilesAsDataUrls(files);
      this.typePhotos.update((current) => [...current, ...loaded]);
    } catch {
      this.typePhotoError.set('Could not read the selected photos. Please try again.');
    } finally {
      this.readingTypePhotos.set(false);
    }
  }

  removeTypePhoto(index: number): void {
    this.typePhotos.update((list) => list.filter((_, i) => i !== index));
    this.typePhotoError.set('');
  }

  async onRoomPhotosSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    input.value = '';
    if (!files.length) return;
    this.roomPhotoError.set('');

    if (this.roomPhotos().length + files.length > MAX_ROOM_PHOTOS) {
      this.roomPhotoError.set(`You can attach up to ${MAX_ROOM_PHOTOS} photos.`);
      return;
    }
    if (files.some((file) => !ALLOWED_IMAGE_TYPES.includes(file.type))) {
      this.roomPhotoError.set('Choose JPG, PNG, or WebP images only.');
      return;
    }
    if (files.some((file) => file.size > MAX_PHOTO_BYTES || file.size === 0)) {
      this.roomPhotoError.set('Each photo must be non-empty and no larger than 10 MB.');
      return;
    }

    this.readingRoomPhotos.set(true);
    try {
      const loaded = await readFilesAsDataUrls(files);
      this.roomPhotos.update((current) => [...current, ...loaded]);
    } catch {
      this.roomPhotoError.set('Could not read the selected photos. Please try again.');
    } finally {
      this.readingRoomPhotos.set(false);
    }
  }

  removeRoomPhoto(index: number): void {
    this.roomPhotos.update((list) => list.filter((_, i) => i !== index));
    this.roomPhotoError.set('');
  }

  openAddRoomType(dialog: HTMLDialogElement): void {
    this.editingRoomType.set(null);
    this.typeName.set('');
    this.typeDescription.set('');
    this.typeRate.set(null);
    this.publishType.set(false);
    this.typePhotos.set([]);
    this.typePhotoError.set('');
    this.typeError.set('');
    this.typeSuccess.set('');
    dialog.showModal();
  }

  openEditRoomType(rt: AdminRoomType, dialog: HTMLDialogElement): void {
    this.editingRoomType.set(rt);
    this.typeName.set(rt.name || '');
    this.typeDescription.set(rt.description || '');
    this.typeRate.set(Math.round((rt.basePriceMinor || 0) / 100));
    this.publishType.set(Boolean(rt.isPublished));
    const existingImages = (rt as AdminRoomType & { images?: string[] }).images;
    this.typePhotos.set(existingUrlsToPhotoEntries(existingImages));
    this.typePhotoError.set('');
    this.typeError.set('');
    this.typeSuccess.set('');
    dialog.showModal();
  }

  async submitAddRoomType(dialog: HTMLDialogElement): Promise<void> {
    if (this.savingType() || this.readingTypePhotos()) return;
    const rate = this.typeRate();
    if (!this.validType() || rate === null) {
      this.typeError.set('Enter a name, description and positive nightly rate in whole KES.');
      return;
    }
    this.savingType.set(true);
    this.typeError.set('');
    const images = this.typePhotos().map((p) => p.data);
    const editing = this.editingRoomType();

    try {
      if (editing) {
        const updated = await this.adminData.updateRoomType(editing, {
          name: this.typeName().trim(),
          description: this.typeDescription().trim(),
          basePriceMinor: rate * 100,
          isPublished: this.publishType(),
          images,
        });
        this.typeSuccess.set(`${updated.name} updated.`);
      } else {
        const created = await this.adminData.createRoomType({
          name: this.typeName().trim(),
          description: this.typeDescription().trim(),
          basePriceMinor: rate * 100,
          isPublished: this.publishType(),
          ...(images.length > 0 ? { images } : {}),
        });
        if (this.showAddRoomModal()) {
          this.newRoomTypeId.set(created.id);
          this.roomError.set('');
        }
        this.typeSuccess.set(`${created.name} added ${created.isPublished ? 'and published' : 'as a draft'}.`);
      }
      this.editingRoomType.set(null);
      dialog.close();
    } catch (error) {
      this.typeError.set(saveMessage(error, 'Could not save the room type. Please try again.'));
    } finally {
      this.savingType.set(false);
    }
  }

  openAddRoomModal(): void {
    const firstType = this.roomTypes()[0];
    this.editingRoom.set(null);
    this.roomError.set('');
    this.roomPhotoError.set('');
    this.roomPhotos.set([]);
    this.newRoomNumber.set('');
    this.newRoomTypeId.set(firstType?.id ?? '');
    this.newFloor.set(1);
    this.newWing.set('');
    this.newStatus.set('Available');
    this.showAddRoomModal.set(true);
  }

  openEditRoomModal(room: AdminInventoryRoom, event?: Event): void {
    event?.stopPropagation();
    this.selectedRoom.set(null);
    this.editingRoom.set(room);
    this.roomError.set('');
    this.roomPhotoError.set('');

    const matchedType =
      this.roomTypes().find((rt) => rt.id === room.roomTypeId) ??
      this.roomTypes().find((rt) => rt.name.toLowerCase() === (room.type || '').toLowerCase());

    this.newRoomNumber.set(room.roomNumber || '');
    this.newRoomTypeId.set(matchedType?.id ?? room.roomTypeId ?? this.roomTypes()[0]?.id ?? '');
    this.newFloor.set(Number(room.floor) || 1);
    this.newWing.set(room.wing || room.notes || '');
    this.newStatus.set(room.status || 'Available');
    this.roomPhotos.set(existingUrlsToPhotoEntries(room.images));
    this.showAddRoomModal.set(true);
  }

  closeAddRoomModal(): void {
    if (!this.savingRoom() && !this.readingRoomPhotos()) {
      this.showAddRoomModal.set(false);
      this.editingRoom.set(null);
    }
  }

  async submitAddRoom(): Promise<void> {
    if (this.savingRoom() || this.readingRoomPhotos()) return;
    const roomNum = this.newRoomNumber().trim();
    const type = this.selectedType();
    if (!roomNum || !type) {
      this.roomError.set('Enter a room number and choose a room type.');
      return;
    }
    this.roomError.set('');
    this.savingRoom.set(true);
    const images = this.roomPhotos().map((p) => p.data);
    const editing = this.editingRoom();

    try {
      if (editing) {
        await this.adminData.updateRoom(editing, {
          roomNumber: roomNum,
          roomTypeId: type.id,
          status: this.newStatus(),
          floor: Number(this.newFloor()) || 1,
          wing: this.newWing(),
          notes: this.newWing(),
          images,
        });
      } else {
        await this.adminData.createRoom({
          roomNumber: roomNum,
          roomTypeId: type.id,
          status: this.newStatus(),
          floor: Number(this.newFloor()) || 1,
          wing: this.newWing(),
          ...(images.length > 0 ? { images } : {}),
        });
      }
      this.editingRoom.set(null);
      this.showAddRoomModal.set(false);
    } catch (error) {
      this.roomError.set(saveMessage(error, 'Could not save the room. Please try again.'));
    } finally {
      this.savingRoom.set(false);
    }
  }
}
