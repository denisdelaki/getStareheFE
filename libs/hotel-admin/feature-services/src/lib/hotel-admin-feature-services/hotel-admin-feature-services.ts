import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { StatusBadgeComponent } from '@org/hotel-admin-ui';
import type { ServiceItem } from '@org/shared-types';

@Component({
  selector: 'lib-hotel-admin-feature-services',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-services.html',
  styleUrl: './hotel-admin-feature-services.css',
})
export class HotelAdminFeatureServices {
  private readonly adminData = inject(AdminDataService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly viewMode = signal<'list' | 'add' | 'published'>('list');
  readonly selectedCategory = signal<string>('all');
  readonly searchQuery = signal<string>('');
  readonly publishedService = signal<ServiceItem | null>(null);

  readonly services = this.adminData.services;

  readonly liveCount = computed(
    () =>
      this.services().filter(
        (s) => s.status === 'published' || (s.visibility || '').toLowerCase() === 'active',
      ).length,
  );

  readonly draftCount = computed(
    () =>
      this.services().filter(
        (s) => s.status === 'draft' || (s.visibility || '').toLowerCase() === 'draft',
      ).length,
  );

  readonly seasonalCount = computed(
    () =>
      this.services().filter((s) => (s.visibility || '').toLowerCase() === 'seasonal').length,
  );

  readonly categories = computed(() => {
    const unique = new Set<string>();
    for (const s of this.services()) {
      const cat = (s.category || '').trim();
      if (cat) unique.add(cat);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredServices = computed(() => {
    let list = this.services();
    const cat = this.selectedCategory().toLowerCase();
    if (cat !== 'all') {
      list = list.filter((s) => (s.category || '').toLowerCase() === cat);
    }
    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter((s) => {
        const titleStr = ((s as unknown as { title?: string }).title || s.name || '').toLowerCase();
        const catStr = (s.category || '').toLowerCase();
        const availStr = (s.availability || '').toLowerCase();
        return titleStr.includes(q) || catStr.includes(q) || availStr.includes(q);
      });
    }
    return list;
  });

  // Reactive form for adding a service (empty defaults — no hardcoded sample data)
  readonly serviceForm = this.fb.group({
    name: ['', [Validators.required]],
    category: ['', [Validators.required]],
    duration: ['', [Validators.required]],
    description: ['', [Validators.required]],
    price: ['', [Validators.required]],
    capacity: [''],
    availableDays: [''],
    timeSlots: [''],
    tags: [''],
    visibility: ['Visible on website'],
  });

  constructor() {
    this.route.url.subscribe((segments) => {
      const path = segments.length ? segments[0].path : '';
      if (path === 'new') {
        this.viewMode.set('add');
      } else if (path === 'published') {
        this.viewMode.set('published');
      } else {
        this.viewMode.set('list');
      }
    });
  }

  showAddForm(): void {
    this.viewMode.set('add');
  }

  backToList(): void {
    this.viewMode.set('list');
    this.router.navigate(['/services']);
  }

  saveDraft(): void {
    const val = this.serviceForm.value;
    const name = (val.name || '').trim();
    if (!name) return;
    const numPrice = Number(String(val.price || '0').replace(/[^0-9.-]+/g, '')) || 0;
    const availabilityParts = [val.availableDays?.trim(), val.timeSlots?.trim()].filter(Boolean);
    const newService = this.adminData.createService({
      name,
      category: (val.category || '').trim() || 'General',
      duration: (val.duration || '').trim(),
      description: (val.description || '').trim(),
      price: numPrice,
      priceDisplay: `KES ${numPrice.toLocaleString()}`,
      availability: availabilityParts.join(' · ') || 'By appointment',
      status: 'draft',
      visibility: 'Draft',
    });
    this.publishedService.set(newService);
    this.serviceForm.reset({ visibility: 'Visible on website' });
    this.backToList();
  }

  publishService(): void {
    const val = this.serviceForm.value;
    const name = (val.name || '').trim();
    if (!name) return;
    const numPrice = Number(String(val.price || '0').replace(/[^0-9.-]+/g, '')) || 0;
    const availabilityParts = [val.availableDays?.trim(), val.timeSlots?.trim()].filter(Boolean);
    const newService = this.adminData.createService({
      name,
      category: (val.category || '').trim() || 'General',
      duration: (val.duration || '').trim(),
      description: (val.description || '').trim(),
      price: numPrice,
      priceDisplay: `KES ${numPrice.toLocaleString()}`,
      capacity: (val.capacity || '').trim(),
      availableDays: (val.availableDays || '').trim(),
      availability: availabilityParts.join(' · ') || 'Daily',
      status: 'published',
      visibility: 'Active',
    });
    this.publishedService.set(newService);
    this.serviceForm.reset({ visibility: 'Visible on website' });
    this.viewMode.set('published');
  }
}
