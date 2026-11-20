import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogFeatureCompare } from './catalog-feature-compare';

describe('CatalogFeatureCompare', () => {
  let component: CatalogFeatureCompare;
  let fixture: ComponentFixture<CatalogFeatureCompare>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogFeatureCompare],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogFeatureCompare);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
