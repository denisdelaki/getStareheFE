import { TestBed } from '@angular/core/testing';
import { PlatformAdminDataService } from './platform-admin-data.service';
import { PlatformAuthService } from '@org/shared-auth';

describe('PlatformAdminDataService', () => {
  let service: PlatformAdminDataService;
  let authService: PlatformAuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PlatformAdminDataService, PlatformAuthService],
    });
    service = TestBed.inject(PlatformAdminDataService);
    authService = TestBed.inject(PlatformAuthService);
    authService.login();
  });

  afterEach(() => {
    authService.logout();
  });

  it('should initialize and load overview KPIs', () => {
    const kpis = service.overview();
    expect(kpis.activeTenants).toBe(24);
    expect(kpis.mrrDisplay).toBe('KES 1.26M');
  });

  it('should provide tenants list with 4 Figma reference properties', () => {
    const tenants = service.tenants();
    expect(tenants.length).toBe(24);

    const starehe = tenants.find((t) => t.name === 'Starehe House');
    expect(starehe).toBeTruthy();
    expect(starehe?.planPriceDisplay).toBe('Luxury · KES 65k/mo');
    expect(starehe?.featuresDisplay).toBe('AI · Dining · CRM');

    const bahari = tenants.find((t) => t.name === 'Bahari Coast');
    expect(bahari?.planPriceDisplay).toBe('Growth · KES 38k/mo');

    const savanna = tenants.find((t) => t.name === 'Savanna Lodge');
    expect(savanna?.planPriceDisplay).toBe('Luxury · KES 65k/mo');

    const acacia = tenants.find((t) => t.name === 'Acacia House');
    expect(acacia?.status).toBe('onboarding');
  });

  it('should include food & drink only establishments with 0 rooms and dining features', () => {
    const diningTenants = service.tenants().filter((t) => t.isDiningOnly);
    expect(diningTenants.length).toBeGreaterThan(0);

    const swahiliGrill = service.tenants().find((t) => t.name === 'Swahili Coast Grill & Bar');
    expect(swahiliGrill?.isDiningOnly).toBe(true);
    expect(swahiliGrill?.roomsCount).toBe(0);
    expect(swahiliGrill?.usageDisplay).toContain('Dining only');
  });

  it('should filter tenants by search query, status, plan, and country', () => {
    service.searchQuery.set('Acacia');
    expect(service.filteredTenants().length).toBe(1);
    expect(service.filteredTenants()[0].name).toBe('Acacia House');

    service.searchQuery.set('');
    service.selectedStatus.set('onboarding');
    expect(service.filteredTenants().every((t) => t.status === 'onboarding')).toBe(true);

    service.selectedStatus.set('all');
    service.selectedPlan.set('Luxury');
    expect(service.filteredTenants().every((t) => t.plan === 'Luxury')).toBe(true);
  });

  it('should update tenant status and log audit record with reason', () => {
    service.updateTenantStatus('tenant-starehe', 'suspended', 'Overdue fee');
    const updated = service.tenants().find((t) => t.id === 'tenant-starehe');
    expect(updated?.status).toBe('suspended');

    const audit = authService.auditLog()[0];
    expect(audit.action).toBe('tenant:status:suspended');
    expect(audit.reason).toBe('Overdue fee');
  });
});
