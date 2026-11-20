import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogFeatureDetails } from './catalog-feature-details';

describe('CatalogFeatureDetails', () => {
  let component: CatalogFeatureDetails;
  let fixture: ComponentFixture<CatalogFeatureDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogFeatureDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogFeatureDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
