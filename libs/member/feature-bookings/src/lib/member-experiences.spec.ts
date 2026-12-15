import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { ApiService, ExperienceBookingsApi, MemberVisit } from '@org/shared-api-client';
import { MemberExperiences } from './member-experiences';

describe('Member experiences', () => {
  const visit: MemberVisit = {
    id: 'visit', experienceId: 'spa', title: 'Spa', status: 'requested',
    startsAt: '2031-01-01T10:00:00Z', rating: null, comment: '', canReview: false,
  };

  afterEach(() => jest.restoreAllMocks());

  function setup() {
    const api = {
      myVisits: jest.fn().mockResolvedValue({ items: [visit], nextCursor: null }),
      requestVisit: jest.fn().mockResolvedValue({ ...visit, id: 'second' }),
      review: jest.fn(),
    };
    jest.spyOn(ApiService, 'apiV1PublicExperiencesList').mockResolvedValue([{
      id: 'spa', title: 'Spa', slug: 'spa', category: 'Spa', tag: '', headline: '',
      description: '', fullDescription: '', duration: '1 hour', priceKes: 2000,
      priceDisplay: 'KES 2,000', imageUrl: '', imageAlt: '', inclusions: [], schedule: '', location: '',
    }]);
    TestBed.configureTestingModule({
      imports: [MemberExperiences],
      providers: [
        { provide: ExperienceBookingsApi, useValue: api },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ experienceId: 'spa' }) } } },
      ],
    });
    const fixture = TestBed.createComponent(MemberExperiences);
    fixture.detectChanges();
    return { fixture, api, component: fixture.componentInstance };
  }

  it('preselects the public service and sends the requested instant, not a confirmation', async () => {
    const { fixture, api, component } = setup();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.experienceId).toBe('spa');
    expect(fixture.nativeElement.textContent).not.toContain('Leave a review');
    component.preferred = '2000-01-01T10:00';
    await component.request();
    expect(api.requestVisit).not.toHaveBeenCalled();
    component.preferred = '2099-01-01T10:00';
    await component.request();
    expect(api.requestVisit).toHaveBeenCalledWith('spa', new Date('2099-01-01T10:00').toISOString());
    expect(component.visits()[0].status).toBe('requested');
  });

  it('keeps failed drafts and publishes only for a completed visit', async () => {
    const { fixture, api, component } = setup();
    await fixture.whenStable();
    const completed: MemberVisit = { ...visit, status: 'completed', canReview: true };
    component.visits.set([completed]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Leave a review');
    component.edit(completed);
    component.rating = 5;
    component.comment = ' Great visit ';
    await component.submitReview(visit);
    expect(api.review).not.toHaveBeenCalled();
    api.review.mockRejectedValueOnce(new Error('offline'));
    await component.submitReview(completed);
    expect(component.editing()).toBe('visit');
    expect(component.comment).toBe(' Great visit ');
    api.review.mockResolvedValueOnce({ ...completed, rating: 5, comment: 'Great visit' });
    await component.submitReview(completed);
    expect(api.review).toHaveBeenCalledWith('visit', 5, 'Great visit');
    expect(component.visits()[0].rating).toBe(5);
  });
});
