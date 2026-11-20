import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MemberFeatureProfile } from './member-feature-profile';

describe('MemberFeatureProfile', () => {
  let component: MemberFeatureProfile;
  let fixture: ComponentFixture<MemberFeatureProfile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberFeatureProfile],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberFeatureProfile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
