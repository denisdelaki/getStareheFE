import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureGuests } from './hotel-admin-feature-guests';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureGuests', () => {
  let component: HotelAdminFeatureGuests;
  let fixture: ComponentFixture<HotelAdminFeatureGuests>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureGuests],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureGuests);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load guests list', () => {
    expect(component).toBeTruthy();
    expect(component.normalizedGuests().length).toBeGreaterThanOrEqual(4);
  });

  it('filters guests by gold tab and search query', () => {
    component.onTabChange('gold');
    expect(component.filteredGuests().every((g) => g.isGold)).toBe(true);

    component.onTabChange('all');
    component.searchQuery.set('David');
    expect(component.filteredGuests().length).toBe(1);
    expect(component.filteredGuests()[0].name).toBe('David Otieno');
  });

  it('selects a guest profile card', () => {
    const amelia = component.normalizedGuests().find((g) => g.name === 'Amelia Reed');
    if (amelia) {
      component.selectGuest(amelia.email);
      expect(component.selectedGuest()?.name).toBe('Amelia Reed');
      expect(component.selectedGuest()?.totalSpend).toBe(342800);
    }
  });
});
