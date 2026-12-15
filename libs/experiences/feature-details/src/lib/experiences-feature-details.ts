import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, catchError, merge, startWith, switchMap, tap } from 'rxjs';
import { TenantConfigService } from '@org/shared-tenant';
import {
  EXPERIENCES_API,
  ExperienceItem,
  ExperienceReviews,
} from '@org/experiences-data-access';

@Component({
  selector: 'lib-experiences-feature-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './experiences-feature-details.html',
  styleUrl: './experiences-feature-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperiencesFeatureDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly experiencesApi = inject(EXPERIENCES_API);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  readonly tenant = inject(TenantConfigService);
  private readonly reviewRequests = new Subject<void>();

  readonly item = signal<ExperienceItem | null>(null);
  readonly notFound = signal<boolean>(false);
  readonly related = signal<readonly ExperienceItem[]>([]);
  readonly loadError = signal(false);
  readonly relatedError = signal(false);
  readonly reviews = signal<ExperienceReviews | null>(null);
  readonly reviewsLoading = signal(false);
  readonly reviewsError = signal(false);
  readonly selectedPhoto = signal('');
  readonly failedPhotos = signal<string[]>([]);
  readonly photos = computed(() =>
    this.item()?.images.filter(url => !this.failedPhotos().includes(url)) ?? []);
  readonly mainPhoto = computed(() =>
    this.photos().includes(this.selectedPhoto()) ? this.selectedPhoto() : this.photos()[0]);
  readonly memberLink = computed(() => {
    const portal = this.tenant.tenant().urls.memberPortal?.replace(/\/$/, '');
    return portal ? `${portal}/experiences/${this.item()?.id}` : null;
  });

  constructor() {
    this.route.paramMap.pipe(
      switchMap(params => {
        this.item.set(null);
        this.notFound.set(false);
        this.loadError.set(false);
        this.selectedPhoto.set('');
        this.failedPhotos.set([]);
        this.related.set([]);
        this.relatedError.set(false);
        this.reviews.set(null);
        this.reviewsError.set(false);
        this.reviewsLoading.set(false);
        return this.experiencesApi.getBySlug(params.get('slug') ?? '').pipe(
          catchError(() => {
            this.loadError.set(true);
            return EMPTY;
          }),
          switchMap(exp => {
            if (!exp) {
              this.notFound.set(true);
              return EMPTY;
            }
            this.item.set(exp);
            this.setupSeo(exp);
            return merge(this.loadRelated(exp), this.loadReviews(exp.id));
          }),
        );
      }),
      takeUntilDestroyed(),
    ).subscribe();
  }

  private loadRelated(current: ExperienceItem) {
    return this.experiencesApi.getAll().pipe(
      tap(all => this.related.set(all.filter(item => item.id !== current.id)
        .sort((a, b) => Number(b.category === current.category) - Number(a.category === current.category))
        .slice(0, 3))),
      catchError(() => {
        this.relatedError.set(true);
        return EMPTY;
      }),
    );
  }

  private loadReviews(id: string) {
    return this.reviewRequests.pipe(
      startWith(undefined),
      switchMap(() => {
        this.reviewsLoading.set(true);
        this.reviewsError.set(false);
        const previous = this.reviews();
        return this.experiencesApi.getReviews(id, previous?.nextCursor ?? undefined).pipe(
          tap(page => {
            this.reviews.set({ ...page, items: [...(previous?.items ?? []), ...page.items] });
            this.reviewsLoading.set(false);
          }),
          catchError(() => {
            this.reviewsLoading.set(false);
            this.reviewsError.set(true);
            return EMPTY;
          }),
        );
      }),
    );
  }

  moreReviews(): void {
    this.reviewRequests.next();
  }

  photoFailed(url: string): void {
    this.failedPhotos.update(failed => [...failed, url]);
  }

  private setupSeo(exp: ExperienceItem): void {
    const title = `${exp.title} · ${this.tenant.tenant().name}`;
    this.titleService.setTitle(title);
    this.metaService.updateTag({ name: 'description', content: exp.description });
    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: exp.description });
    this.metaService.updateTag({ property: 'og:image', content: exp.imageUrl });
  }
}
