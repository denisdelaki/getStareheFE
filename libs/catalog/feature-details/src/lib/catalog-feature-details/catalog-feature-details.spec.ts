import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogFeatureDetails } from './catalog-feature-details';
import { ROOMS_API, MockRoomsApi, CompareStore } from '@org/catalog-data-access';
import { StaySearchStore } from '@org/booking-data-access';
import { STABLE_CLOCK } from '@org/booking-util';

describe('CatalogFeatureDetails', () => {
  let component: CatalogFeatureDetails;
  let fixture: ComponentFixture<CatalogFeatureDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogFeatureDetails],
      providers: [
        provideRouter([]),
        { provide: ROOMS_API, useClass: MockRoomsApi },
        { provide: STABLE_CLOCK, useValue: '2026-11-20' },
        StaySearchStore,
        CompareStore,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogFeatureDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads room details for the ocean suite by default', () => {
    component.loadRoom('the-ocean-suite');
    expect(component.room()).toBeTruthy();
    expect(component.room()?.title).toBe('The Ocean Suite');
    expect(component.notFound()).toBe(false);
    expect(component.subtotal()).toBe(84000); // 3 nights * 28000
    expect(component.taxes()).toBe(13440); // 16% of 84000
    expect(component.total()).toBe(97440);
  });

  it('sets notFound when slug does not exist', () => {
    component.loadRoom('unknown-presidential-palace');
    expect(component.notFound()).toBe(true);
    expect(component.room()).toBeNull();
  });

  it('cycles through gallery images', () => {
    component.loadRoom('the-ocean-suite');
    expect(component.activeImageIndex()).toBe(0);

    component.nextImage();
    expect(component.activeImageIndex()).toBe(1);

    component.prevImage();
    expect(component.activeImageIndex()).toBe(0);
  });
});
