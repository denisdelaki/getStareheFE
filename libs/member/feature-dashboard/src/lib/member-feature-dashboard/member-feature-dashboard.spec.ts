import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MemberFeatureDashboard } from './member-feature-dashboard';
import { TENANT_STAREHE, TENANT_SWAHILI_GRILL, TenantConfigService } from '@org/shared-tenant';

describe('MemberFeatureDashboard', () => {
  let component: MemberFeatureDashboard;
  let fixture: ComponentFixture<MemberFeatureDashboard>;
  let tenantConfigService: TenantConfigService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberFeatureDashboard],
      providers: [provideRouter([])],
    }).compileComponents();

    tenantConfigService = TestBed.inject(TenantConfigService);
    tenantConfigService.setTenant(TENANT_STAREHE);

    fixture = TestBed.createComponent(MemberFeatureDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render upcoming escape for hotel tenants with lodging', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('YOUR UPCOMING ESCAPE');
    expect(compiled.textContent).toContain('Order to your room');
  });

  it('should render upcoming table reservation for dining-only tenants', () => {
    tenantConfigService.setTenant(TENANT_SWAHILI_GRILL);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('YOUR UPCOMING TABLE RESERVATION');
    expect(compiled.textContent).toContain('Digital table order');
  });
});
