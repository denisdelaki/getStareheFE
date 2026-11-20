import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MemberFeatureDashboard } from './member-feature-dashboard';

describe('MemberFeatureDashboard', () => {
  let component: MemberFeatureDashboard;
  let fixture: ComponentFixture<MemberFeatureDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberFeatureDashboard],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberFeatureDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
