import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformAdminFeaturePlans } from './platform-admin-feature-plans';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import { PlatformAuthService } from '@org/shared-auth';

describe('PlatformAdminFeaturePlans', () => {
  let component: PlatformAdminFeaturePlans;
  let fixture: ComponentFixture<PlatformAdminFeaturePlans>;
  let dataService: PlatformAdminDataService;
  let authService: PlatformAuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeaturePlans],
      providers: [
        provideRouter([]),
        PlatformAdminDataService,
        PlatformAuthService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeaturePlans);
    component = fixture.componentInstance;
    dataService = TestBed.inject(PlatformAdminDataService);
    authService = TestBed.inject(PlatformAuthService);
    authService.login('superadmin@starehe.com', 'starehe2026!');
    await fixture.whenStable();
  });

  it('should create and render the 3 plan tiers', () => {
    expect(component).toBeTruthy();
    expect(component.plans().length).toBe(3);
    expect(component.plans().map((p) => p.name)).toEqual(['Starter', 'Growth', 'Luxury']);
  });

  it('should calculate tenant distribution per plan', () => {
    expect(component.getTenantCountForPlan('Starter')).toBeGreaterThan(0);
    expect(component.getTenantCountForPlan('Growth')).toBeGreaterThan(0);
    expect(component.getTenantCountForPlan('Luxury')).toBeGreaterThan(0);
  });
});
