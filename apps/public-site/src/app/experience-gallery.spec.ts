import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { EXPERIENCES_API, ExperienceItem, ExperienceReviews } from '@org/experiences-data-access';
import { ExperiencesFeatureDetails } from '@org/experiences-feature-details';
import { TenantConfigService } from '@org/shared-tenant';

it('shows the tenant gallery and alternatives and drops late reviews after navigation', () => {
  const spa: ExperienceItem = {
    id: 'spa', slug: 'spa', title: 'Spa', category: 'Spa', tag: '', headline: '',
    description: 'Relax', duration: '60 minutes', priceKes: 2000, priceDisplay: 'KES 2,000',
    images: ['/first.jpg', '/second.jpg'], imageUrl: '/first.jpg', imageAlt: 'Spa', inclusions: [],
  };
  const yoga = { ...spa, id: 'yoga', slug: 'yoga', title: 'Yoga', images: [], imageUrl: '' };
  const params = new BehaviorSubject(convertToParamMap({ slug: 'spa' }));
  const late = new Subject<ExperienceReviews>();
  const api = {
    getBySlug: (slug: string) => of(slug === 'spa' ? spa : yoga),
    getAll: () => of([spa, yoga]),
    getReviews: (id: string) => id === 'spa' ? late : of({
      items: [{ rating: 4, comment: 'Excellent class', reviewedAt: '2026-01-01T12:00Z' }],
      count: 1, average: 4, nextCursor: null,
    }),
  };
  TestBed.configureTestingModule({
    imports: [ExperiencesFeatureDetails],
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { paramMap: params } },
      { provide: EXPERIENCES_API, useValue: api },
      { provide: TenantConfigService, useValue: {
        tenant: () => ({ name: 'Acacia', urls: { memberPortal: 'https://member.test/t/acacia' } }),
        route: (path: string) => `/t/acacia${path}`,
      } },
    ],
  });
  const fixture = TestBed.createComponent(ExperiencesFeatureDetails);
  fixture.detectChanges();
  const page: HTMLElement = fixture.nativeElement;
  page.querySelectorAll('button')[1].click();
  fixture.detectChanges();
  expect(page.querySelector('img')?.getAttribute('src')).toBe('/second.jpg');
  expect(page.querySelector('a[href="https://member.test/t/acacia/experiences/spa"]')).toBeTruthy();
  expect(page.querySelector('a[href="/t/acacia/experiences/yoga"]')).toBeTruthy();
  expect(fixture.componentInstance.related()).toEqual([yoga]);
  params.next(convertToParamMap({ slug: 'yoga' }));
  late.next({ items: [], count: 0, average: null, nextCursor: null });
  fixture.detectChanges();
  expect(fixture.componentInstance.mainPhoto()).toBeUndefined();
  expect(page.textContent).toContain('Excellent class');
  expect(page.textContent).toContain('4.0 / 5');
});
