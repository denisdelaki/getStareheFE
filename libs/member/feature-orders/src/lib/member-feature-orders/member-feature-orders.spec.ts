import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MemberFeatureOrders } from './member-feature-orders';

describe('MemberFeatureOrders', () => {
  let component: MemberFeatureOrders;
  let fixture: ComponentFixture<MemberFeatureOrders>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberFeatureOrders],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberFeatureOrders);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
