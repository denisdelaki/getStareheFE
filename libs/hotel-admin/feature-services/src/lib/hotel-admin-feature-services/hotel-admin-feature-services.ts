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

  // Reactive form for adding a service
  readonly serviceForm = this.fb.group({
    name: ['Coastal yoga', [Validators.required]],
    category: ['Wellbeing', [Validators.required]],
    duration: ['60 minutes', [Validators.required]],
    description: ['A gentle oceanfront practice for all levels.', [Validators.required]],
    price: ['2000', [Validators.required]],
    capacity: ['12 guests', [Validators.required]],
    availableDays: ['Monday — Friday', [Validators.required]],
    timeSlots: ['07:00 · 08:30', [Validators.required]],
    tags: ['Wellness, Outdoor, All levels'],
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
    const numPrice = Number(String(val.price || '0').replace(/[^0-9.-]+/g, '')) || 0;
    const newService = this.adminData.createService({
      name: val.name || 'Untitled service',
      category: val.category || 'Wellbeing',
      price: numPrice,
      priceDisplay: `KES ${numPrice.toLocaleString()}`,
      availability: `${val.availableDays || 'Daily'} · ${val.timeSlots || 'All day'}`,
      status: 'draft',
      visibility: 'Draft',
    });
    this.publishedService.set(newService);
    this.backToList();
  }

  publishService(): void {
    const val = this.serviceForm.value;
    const numPrice = Number(String(val.price || '2000').replace(/[^0-9.-]+/g, '')) || 2000;
    const newService = this.adminData.createService({
      name: val.name || 'Coastal yoga',
      category: val.category || 'Wellbeing',
      duration: val.duration || '60 minutes',
      description: val.description || 'A gentle oceanfront practice for all levels.',
      price: numPrice,
      priceDisplay: `KES ${numPrice.toLocaleString()}`,
      capacity: val.capacity || '12 guests',
      availableDays: val.availableDays || 'Monday — Friday',
      availability: `${val.availableDays || 'Mon–Fri'} · 07:00`,
      status: 'published',
      visibility: 'Active',
    });
    this.publishedService.set(newService);
    this.viewMode.set('published');
  }
}
