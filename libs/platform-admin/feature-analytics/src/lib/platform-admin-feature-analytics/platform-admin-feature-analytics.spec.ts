import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlatformAdminFeatureAnalytics } from './platform-admin-feature-analytics';

describe('PlatformAdminFeatureAnalytics', () => {
  let component: PlatformAdminFeatureAnalytics;
  let fixture: ComponentFixture<PlatformAdminFeatureAnalytics>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureAnalytics],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureAnalytics);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
