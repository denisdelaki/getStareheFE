import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureMenu } from './hotel-admin-feature-menu';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureMenu', () => {
  let component: HotelAdminFeatureMenu;
  let fixture: ComponentFixture<HotelAdminFeatureMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureMenu],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureMenu);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load menu items and ingredients', () => {
    expect(component).toBeTruthy();
    expect(component.menuItems().length).toBeGreaterThanOrEqual(6);
    expect(component.ingredients().length).toBeGreaterThanOrEqual(3);
  });

  it('filters dishes by category', () => {
    component.selectedCategory.set('lunch');
    expect(component.filteredMenuItems().every((d) => d.category.toLowerCase() === 'lunch')).toBe(true);
  });
});
