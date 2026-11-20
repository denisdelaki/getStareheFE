import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiningFeatureCart } from './dining-feature-cart';

describe('DiningFeatureCart', () => {
  let component: DiningFeatureCart;
  let fixture: ComponentFixture<DiningFeatureCart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiningFeatureCart],
    }).compileComponents();

    fixture = TestBed.createComponent(DiningFeatureCart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
