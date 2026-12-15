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
import { TenantConfigService } from '@org/shared-tenant';
import {
  EXPERIENCES_API,
  ExperienceCategory,
  ExperienceItem,
} from '@org/experiences-data-access';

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

  readonly tenant = inject(TenantConfigService);
  readonly error = signal(false);
  readonly loading = signal(true);
  readonly categories = computed(() =>
    [...new Set(['All services', ...this.allItems().map(item => item.category).filter(Boolean)])]);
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
    this.titleService.setTitle(`Experiences & Services · ${this.tenant.tenant().name}`);
    this.loadData();
  }

  loadData(): void {
    this.error.set(false);
    this.loading.set(true);
    const sub = this.experiencesApi.getAll().subscribe({
      next: (data) => {
        this.allItems.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  selectCategory(category: ExperienceCategory): void {
    this.selectedCategory.set(category);
  }
}
