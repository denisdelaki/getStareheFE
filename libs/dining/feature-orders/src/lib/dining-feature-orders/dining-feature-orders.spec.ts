import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiningFeatureOrders } from './dining-feature-orders';

describe('DiningFeatureOrders', () => {
  let component: DiningFeatureOrders;
  let fixture: ComponentFixture<DiningFeatureOrders>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiningFeatureOrders],
    }).compileComponents();

    fixture = TestBed.createComponent(DiningFeatureOrders);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
