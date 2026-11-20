import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiningFeatureOrderTracking } from './dining-feature-order-tracking';

describe('DiningFeatureOrderTracking', () => {
  let component: DiningFeatureOrderTracking;
  let fixture: ComponentFixture<DiningFeatureOrderTracking>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiningFeatureOrderTracking],
    }).compileComponents();

    fixture = TestBed.createComponent(DiningFeatureOrderTracking);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
