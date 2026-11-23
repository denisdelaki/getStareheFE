export type PlatformRole = 'platform_owner' | 'platform_billing' | 'platform_support';

export type PlatformPermission =
  | 'tenants:read'
  | 'tenants:create'
  | 'tenants:update'
  | 'tenants:suspend'
  | 'plans:read'
  | 'plans:write'
  | 'billing:read'
  | 'billing:write'
  | 'features:write'
  | 'usage:read'
  | 'support:read'
  | 'support:write'
  | 'support:impersonate'
  | 'audit:read'
  | '*';

export const PLATFORM_ROLE_PERMISSIONS: Record<PlatformRole, PlatformPermission[]> = {
  platform_owner: [
    'tenants:read',
    'tenants:create',
    'tenants:update',
    'tenants:suspend',
    'plans:read',
    'plans:write',
    'billing:read',
    'billing:write',
    'features:write',
    'usage:read',
    'support:read',
    'support:write',
    'support:impersonate',
    'audit:read',
    '*',
  ],
  platform_billing: [
    'tenants:read',
    'plans:read',
    'plans:write',
    'billing:read',
    'billing:write',
    'usage:read',
    'audit:read',
  ],
  platform_support: [
    'tenants:read',
    'support:read',
    'support:write',
    'support:impersonate',
    'usage:read',
  ],
};

export interface PlatformUser {
  id: string;
  email: string;
  displayName: string;
  audience: 'platform';
  roles: PlatformRole[];
  permissions: PlatformPermission[];
  mfaVerified: boolean;
  avatarUrl?: string;
}

export interface PlatformAuditRecord {
  id: string;
  actorId: string;
  actorEmail: string;
  targetTenantId?: string;
  action: string;
  reason: string;
  before?: unknown;
  after?: unknown;
  ip?: string;
  timestamp: string;
}

export const DEFAULT_MOCK_PLATFORM_OWNER: PlatformUser = {
  id: 'usr_platform_grace',
  email: 'grace.mwangi@getstarehe.com',
  displayName: 'Grace Mwangi',
  audience: 'platform',
  roles: ['platform_owner'],
  permissions: PLATFORM_ROLE_PERMISSIONS['platform_owner'],
  mfaVerified: true,
};
