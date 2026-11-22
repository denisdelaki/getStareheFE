import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogFeatureCompare } from './catalog-feature-compare';
import { ROOMS_API, MockRoomsApi, CompareStore } from '@org/catalog-data-access';
import { StaySearchStore } from '@org/booking-data-access';
import { STABLE_CLOCK } from '@org/booking-util';

describe('CatalogFeatureCompare', () => {
  let component: CatalogFeatureCompare;
  let fixture: ComponentFixture<CatalogFeatureCompare>;
  let compareStore: CompareStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogFeatureCompare],
      providers: [
        provideRouter([]),
        { provide: ROOMS_API, useClass: MockRoomsApi },
        { provide: STABLE_CLOCK, useValue: '2026-11-20' },
        StaySearchStore,
        CompareStore,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogFeatureCompare);
    component = fixture.componentInstance;
    compareStore = TestBed.inject(CompareStore);
    fixture.detectChanges();
  });

  it('renders default compared rooms (the-ocean-suite & the-garden-retreat)', () => {
    component.loadRooms();
    expect(component.rooms().length).toBeGreaterThanOrEqual(2);
    expect(component.ratesDiffer()).toBe(true);
    expect(component.sizesDiffer()).toBe(true);
  });

  it('removes a room from comparison', () => {
    component.loadRooms();
    const firstRoomId = component.rooms()[0].id;
    component.removeRoom(firstRoomId);

    expect(compareStore.isSelected(firstRoomId)).toBe(false);
  });
});
