import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ExperiencesFeatureDetails } from './experiences-feature-details';
import { EXPERIENCES_API, MockExperiencesApi } from '@org/experiences-data-access';

describe('ExperiencesFeatureDetails', () => {
  let component: ExperiencesFeatureDetails;
  let fixture: ComponentFixture<ExperiencesFeatureDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExperiencesFeatureDetails],
      providers: [
        provideRouter([]),
        { provide: EXPERIENCES_API, useClass: MockExperiencesApi },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExperiencesFeatureDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads experience details for sunset dhow sailing', () => {
    component.loadExperience('sunset-dhow-sailing');
    expect(component.item()).toBeTruthy();
    expect(component.item()?.title).toBe('Sunset Dhow Sailing');
    expect(component.notFound()).toBe(false);
  });

  it('sets notFound when experience does not exist', () => {
    component.loadExperience('non-existent-trek');
    expect(component.notFound()).toBe(true);
    expect(component.item()).toBeNull();
  });
});
