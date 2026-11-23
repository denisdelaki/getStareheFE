import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformAdminFeatureTenants } from './platform-admin-feature-tenants';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import { PlatformAuthService } from '@org/shared-auth';

describe('PlatformAdminFeatureTenants', () => {
  let component: PlatformAdminFeatureTenants;
  let fixture: ComponentFixture<PlatformAdminFeatureTenants>;
  let dataService: PlatformAdminDataService;
  let authService: PlatformAuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureTenants],
      providers: [
        provideRouter([]),
        PlatformAdminDataService,
        PlatformAuthService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureTenants);
    component = fixture.componentInstance;
    dataService = TestBed.inject(PlatformAdminDataService);
    authService = TestBed.inject(PlatformAuthService);
    authService.login('superadmin@starehe.com', 'starehe2026!');
    await fixture.whenStable();
  });

  it('should create and render the exact 4 Figma KPIs', () => {
    expect(component).toBeTruthy();
    expect(component.overview().activeTenants).toBe(24);
    expect(component.overview().mrrDisplay).toBe('KES 1.26M');
    expect(component.overview().monthlyBookings).toBe('8,420');
    expect(component.overview().uptimePercent).toBe(99.98);
  });

  it('should render the Figma tenant rows including Starehe House and Acacia House', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Starehe House');
    expect(compiled.textContent).toContain('Bahari Coast');
    expect(compiled.textContent).toContain('Savanna Lodge');
    expect(compiled.textContent).toContain('Acacia House');
  });

  it('should render dining-only properties with Dining only badge and dining orders usage', () => {
    // Filter to dining-only properties
    component.selectedType = 'dining-only';
    fixture.detectChanges();

    const filtered = component.filteredTenants();
    expect(filtered.length).toBeGreaterThan(0);
    const diningProperty = filtered[0];
    expect(diningProperty.isDiningOnly).toBe(true);
    expect(diningProperty.roomsCount).toBe(0);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Dining only');
  });

  it('should filter tenants by search query', () => {
    component.searchQuery = 'Bahari';
    fixture.detectChanges();

    const filtered = component.filteredTenants();
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe('Bahari Coast');
  });

  it('should open and handle suspend action modal with reason', () => {
    const tenant = component.filteredTenants()[0];
    component.promptSuspend(tenant);
    expect(component.auditModalOpen()).toBe(true);
    expect(component.auditModalAction()).toBe('suspend');

    component.handleAuditSubmit({
      confirmed: true,
      reason: 'Overdue invoices beyond 60 days grace period',
      stepUpPassword: 'starehe2026!',
    });

    expect(component.auditModalOpen()).toBe(false);
  });

  it('should render support inbox section with open conversations', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Support inbox');
    expect(compiled.textContent).toContain('Starehe House');
  });
});
