import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ExperiencesFeatureList } from './experiences-feature-list';
import { EXPERIENCES_API, MockExperiencesApi } from '@org/experiences-data-access';

describe('ExperiencesFeatureList', () => {
  let component: ExperiencesFeatureList;
  let fixture: ComponentFixture<ExperiencesFeatureList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExperiencesFeatureList],
      providers: [
        provideRouter([]),
        { provide: EXPERIENCES_API, useClass: MockExperiencesApi },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExperiencesFeatureList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes with all experiences', () => {
    expect(component.allItems().length).toBeGreaterThanOrEqual(4);
    expect(component.selectedCategory()).toBe('All services');
    expect(component.filteredItems().length).toBe(component.allItems().length);
  });

  it('filters experiences by category', () => {
    component.selectCategory('Spa');
    expect(component.filteredItems().every((i) => i.category === 'Spa')).toBe(true);

    component.selectCategory('All services');
    expect(component.filteredItems().length).toBe(component.allItems().length);
  });
});
