import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import {
  EXPERIENCES_API,
  ExperienceItem,
} from '@org/experiences-data-access';

@Component({
  selector: 'lib-experiences-feature-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './experiences-feature-details.html',
  styleUrl: './experiences-feature-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperiencesFeatureDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly experiencesApi = inject(EXPERIENCES_API);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly destroyRef = inject(DestroyRef);

  readonly item = signal<ExperienceItem | null>(null);
  readonly notFound = signal<boolean>(false);
  readonly related = signal<readonly ExperienceItem[]>([]);
  readonly bookingSuccess = signal<boolean>(false);

  ngOnInit(): void {
    const sub = this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') || 'sunset-dhow-sailing';
      this.loadExperience(slug);
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  loadExperience(slug: string): void {
    const sub = this.experiencesApi.getBySlug(slug).subscribe({
      next: (exp) => {
        if (!exp) {
          this.notFound.set(true);
          this.item.set(null);
          return;
        }
        this.notFound.set(false);
        this.item.set(exp);
        this.setupSeo(exp);
        this.loadRelated(exp.id);
      },
      error: () => {
        this.notFound.set(true);
        this.item.set(null);
      },
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  private loadRelated(currentId: string): void {
    const sub = this.experiencesApi.getAll().subscribe({
      next: (all) => {
        this.related.set(all.filter((i) => i.id !== currentId).slice(0, 2));
      },
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  bookExperience(): void {
    this.bookingSuccess.set(true);
    setTimeout(() => this.bookingSuccess.set(false), 5000);
  }

  private setupSeo(exp: ExperienceItem): void {
    const title = `${exp.title} · Starehe House | Diani Beach, Kenya`;
    this.titleService.setTitle(title);
    this.metaService.updateTag({ name: 'description', content: exp.description });
    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: exp.description });
    this.metaService.updateTag({ property: 'og:image', content: exp.imageUrl });
  }
}
