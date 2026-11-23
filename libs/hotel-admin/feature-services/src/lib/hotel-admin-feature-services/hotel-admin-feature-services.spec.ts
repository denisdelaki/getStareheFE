import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HotelAdminFeatureServices } from './hotel-admin-feature-services';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureServices', () => {
  let component: HotelAdminFeatureServices;
  let fixture: ComponentFixture<HotelAdminFeatureServices>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureServices],
      providers: [provideRouter([]), AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureServices);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load services list', () => {
    expect(component).toBeTruthy();
    expect(component.services().length).toBeGreaterThanOrEqual(8);
  });

  it('filters services by category and search query', () => {
    component.selectedCategory.set('spa');
    expect(component.filteredServices().every((s) => s.category.toLowerCase() === 'spa')).toBe(true);

    component.selectedCategory.set('all');
    component.searchQuery.set('dhow');
    expect(component.filteredServices().length).toBe(1);
    expect(component.filteredServices()[0].name).toBe('Sunset dhow sailing');
  });

  it('transitions to add service form and publishes a service', () => {
    component.showAddForm();
    expect(component.viewMode()).toBe('add');

    component.publishService();
    expect(component.viewMode()).toBe('published');
    expect(component.publishedService()?.name).toBe('Coastal yoga');
  });
});
