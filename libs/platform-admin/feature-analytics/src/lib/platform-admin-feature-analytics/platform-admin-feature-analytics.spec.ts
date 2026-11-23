import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformAdminFeatureAnalytics } from './platform-admin-feature-analytics';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import { PlatformAuthService } from '@org/shared-auth';

describe('PlatformAdminFeatureAnalytics', () => {
  let component: PlatformAdminFeatureAnalytics;
  let fixture: ComponentFixture<PlatformAdminFeatureAnalytics>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureAnalytics],
      providers: [
        provideRouter([]),
        PlatformAdminDataService,
        PlatformAuthService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureAnalytics);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and render analytics telemetry', () => {
    expect(component).toBeTruthy();
    expect(component.lodgingTenants().length).toBeGreaterThan(0);
    expect(component.diningTenants().length).toBeGreaterThan(0);
  });
});
