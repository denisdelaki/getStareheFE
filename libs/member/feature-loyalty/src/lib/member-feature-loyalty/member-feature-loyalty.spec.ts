import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MemberFeatureLoyalty } from './member-feature-loyalty';

describe('MemberFeatureLoyalty', () => {
  let component: MemberFeatureLoyalty;
  let fixture: ComponentFixture<MemberFeatureLoyalty>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberFeatureLoyalty],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberFeatureLoyalty);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
