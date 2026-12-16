import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { ROOMS_API, RoomDetail, CompareStore } from '@org/catalog-data-access';
import { StaySearchStore } from '@org/booking-data-access';
import { withTenantPrefix } from '@org/shared-tenant';

@Component({
  selector: 'lib-catalog-feature-compare',
  standalone: true,
  imports: [CommonModule, RouterLink, DecimalPipe],
  templateUrl: './catalog-feature-compare.html',
  styleUrl: './catalog-feature-compare.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogFeatureCompare implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly roomsApi = inject(ROOMS_API);
  readonly compareStore = inject(CompareStore);
  readonly stayStore = inject(StaySearchStore);
  private readonly titleService = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  readonly rooms = signal<readonly RoomDetail[]>([]);
  readonly loading = signal<boolean>(true);

  // Helper to determine whether an attribute differs across the compared rooms
  readonly ratesDiffer = computed(() => {
    const list = this.rooms();
    if (list.length < 2) return false;
    return new Set(list.map((r) => r.pricePerNight)).size > 1;
  });

  readonly sizesDiffer = computed(() => {
    const list = this.rooms();
    if (list.length < 2) return false;
    return new Set(list.map((r) => r.area)).size > 1;
  });

  readonly bedsDiffer = computed(() => {
    const list = this.rooms();
    if (list.length < 2) return false;
    return new Set(list.map((r) => r.bed)).size > 1;
  });

  readonly viewsDiffer = computed(() => {
    const list = this.rooms();
    if (list.length < 2) return false;
    return new Set(list.map((r) => r.view)).size > 1;
  });

  ngOnInit(): void {
    this.titleService.setTitle('Good choices, side by side · Starehe House');

    // 1. Check if rooms are passed in URL ?rooms=room-1,room-2
    const roomsParam = this.route.snapshot.queryParams['rooms'];
    if (roomsParam && typeof roomsParam === 'string') {
      const ids = roomsParam.split(',').map((s) => s.trim()).filter(Boolean);
      if (ids.length > 0) {
        this.compareStore.setFromList(ids);
      }
    }

    // 2. Fetch room details
    this.loadRooms();
  }

  readonly stayRoute = computed(() => withTenantPrefix('/stay'));

  roomDetailLink(slug: string): string[] {
    return [withTenantPrefix('/stay'), slug];
  }

  loadRooms(): void {
    const currentIds = this.compareStore.selectedIds();
    if (currentIds.length === 0) {
      this.rooms.set([]);
      this.loading.set(false);
      return;
    }

    const sub = this.roomsApi.getRoomsByIds(currentIds).subscribe({
      next: (data) => {
        this.rooms.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.rooms.set([]);
        this.loading.set(false);
      },
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  removeRoom(id: string): void {
    this.compareStore.remove(id);
    this.rooms.update((list) => list.filter((r) => r.id !== id && r.slug !== id));
    // Update URL query param
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { rooms: this.compareStore.selectedIds().join(',') },
      queryParamsHandling: 'merge',
    });
  }

  bookRoom(room: RoomDetail): void {
    this.router.navigate([withTenantPrefix('/booking')], {
      queryParams: {
        room: room.slug,
        checkIn: this.stayStore.checkIn(),
        checkOut: this.stayStore.checkOut(),
        adults: this.stayStore.adults(),
        rooms: this.stayStore.rooms(),
      },
    });
  }
}
