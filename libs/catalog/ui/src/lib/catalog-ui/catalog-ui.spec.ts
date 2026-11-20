import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogUi } from './catalog-ui';

describe('CatalogUi', () => {
  let component: CatalogUi;
  let fixture: ComponentFixture<CatalogUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogUi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
