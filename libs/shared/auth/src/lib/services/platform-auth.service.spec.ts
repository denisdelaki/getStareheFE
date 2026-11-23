import { TestBed } from '@angular/core/testing';
import { PlatformAuthService } from './platform-auth.service';
import { DEFAULT_MOCK_PLATFORM_OWNER } from '../models/platform-auth.models';

describe('PlatformAuthService', () => {
  let service: PlatformAuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PlatformAuthService],
    });
    service = TestBed.inject(PlatformAuthService);
  });

  afterEach(() => {
    service.logout();
    sessionStorage.clear();
  });

  it('should initialize unauthenticated or with clean state', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.currentUser()).toBeNull();
  });

  it('should log in as default platform owner Grace Mwangi with platform audience', () => {
    service.login();
    expect(service.isAuthenticated()).toBe(true);
    expect(service.currentUser()?.displayName).toBe('Grace Mwangi');
    expect(service.currentUser()?.audience).toBe('platform');
    expect(service.hasRole('platform_owner')).toBe(true);
    expect(service.hasPermission('tenants:suspend')).toBe(true);
  });

  it('should isolate permissions based on platform role', () => {
    service.login({
      roles: ['platform_billing'],
      permissions: ['billing:read', 'billing:write', 'plans:read', 'plans:write'],
    });

    expect(service.hasRole('platform_billing')).toBe(true);
    expect(service.hasPermission('billing:write')).toBe(true);
    expect(service.hasPermission('tenants:suspend')).toBe(false);
  });

  it('should log audit events with mandatory reason and actor metadata', () => {
    service.login();
    const record = service.logAuditEvent({
      action: 'tenant:suspend',
      targetTenantId: 'tenant-starehe',
      reason: 'Late payment overdue 60 days',
      before: { status: 'active' },
      after: { status: 'suspended' },
    });

    expect(record.actorEmail).toBe(DEFAULT_MOCK_PLATFORM_OWNER.email);
    expect(record.action).toBe('tenant:suspend');
    expect(record.reason).toBe('Late payment overdue 60 days');
    expect(service.auditLog().length).toBeGreaterThan(0);
    expect(service.auditLog()[0].id).toBe(record.id);
  });

  it('should clear state on logout', () => {
    service.login();
    expect(service.isAuthenticated()).toBe(true);
    service.logout();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.currentUser()).toBeNull();
  });
});
