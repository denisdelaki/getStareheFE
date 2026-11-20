import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogFeatureSearch } from './catalog-feature-search';

describe('CatalogFeatureSearch', () => {
  let component: CatalogFeatureSearch;
  let fixture: ComponentFixture<CatalogFeatureSearch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogFeatureSearch],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogFeatureSearch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
