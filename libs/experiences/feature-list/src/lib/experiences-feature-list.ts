import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import {
  EXPERIENCES_API,
  ExperienceCategory,
  ExperienceItem,
} from '@org/experiences-data-access';

export const EXPERIENCE_CATEGORIES: readonly ExperienceCategory[] = [
  'All services',
  'Rooms',
  'Dining',
  'Spa',
  'Experiences',
  'Transfers',
  'Essentials',
];

@Component({
  selector: 'lib-experiences-feature-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './experiences-feature-list.html',
  styleUrl: './experiences-feature-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperiencesFeatureList implements OnInit {
  private readonly experiencesApi = inject(EXPERIENCES_API);
  private readonly titleService = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = EXPERIENCE_CATEGORIES;
  readonly selectedCategory = signal<ExperienceCategory>('All services');
  readonly allItems = signal<readonly ExperienceItem[]>([]);

  readonly filteredItems = computed(() => {
    const cat = this.selectedCategory();
    const list = this.allItems();
    if (cat === 'All services') {
      return list;
    }
    return list.filter((i) => i.category === cat);
  });

  ngOnInit(): void {
    this.titleService.setTitle('Experiences & Services · Starehe House | Diani Beach');
    this.loadData();
  }

  loadData(): void {
    const sub = this.experiencesApi.getAll().subscribe({
      next: (data) => this.allItems.set(data),
      error: () => this.allItems.set([]),
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  selectCategory(category: ExperienceCategory): void {
    this.selectedCategory.set(category);
  }
}
