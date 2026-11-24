import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { MemberLayout } from './member-layout';
import { TENANT_STAREHE, TENANT_SWAHILI_GRILL, TenantConfigService } from '@org/shared-tenant';

describe('MemberLayout', () => {
  let component: MemberLayout;
  let fixture: ComponentFixture<MemberLayout>;
  let tenantConfigService: TenantConfigService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberLayout],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    tenantConfigService = TestBed.inject(TenantConfigService);
    tenantConfigService.setTenant(TENANT_STAREHE);

    fixture = TestBed.createComponent(MemberLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display "My bookings" and "Back to hotel" for lodging tenants', () => {
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('My bookings');
    expect(text).toContain('Back to hotel ↗');
  });

  it('should display "My reservations" and "Back to restaurant" for dining-only tenants', () => {
    tenantConfigService.setTenant(TENANT_SWAHILI_GRILL);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('My reservations');
    expect(text).toContain('Back to restaurant ↗');
  });
});
