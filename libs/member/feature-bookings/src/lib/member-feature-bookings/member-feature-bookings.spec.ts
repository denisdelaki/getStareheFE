import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MemberFeatureBookings } from './member-feature-bookings';

describe('MemberFeatureBookings', () => {
  let component: MemberFeatureBookings;
  let fixture: ComponentFixture<MemberFeatureBookings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberFeatureBookings],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberFeatureBookings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
