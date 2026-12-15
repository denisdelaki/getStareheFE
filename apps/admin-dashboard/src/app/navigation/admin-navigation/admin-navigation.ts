import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@org/shared-auth';
import {
  CapabilityService,
  REGISTERED_TENANTS,
  TenantConfigService,
  withTenantPrefix,
} from '@org/shared-tenant';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  permission?: string;
  featureFlag?: string;
}

@Component({
  selector: 'app-admin-navigation',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-navigation.html',
  styleUrl: './admin-navigation.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminNavigation {
  private readonly authService = inject(AuthService);
  private readonly tenantConfigService = inject(TenantConfigService);
  private readonly capabilityService = inject(CapabilityService);
  private readonly router = inject(Router);

  readonly tenant = this.tenantConfigService.tenant;
  readonly staffUser = this.authService.currentUser;
  readonly switcherOpen = signal(false);

  readonly staffName = computed(() => this.staffUser()?.displayName ?? '');
  readonly staffRole = computed(() => {
    const roles = this.staffUser()?.roles ?? [];
    if (roles.includes('manager')) return 'PROPERTY MANAGER';
    if (roles.includes('reception')) return 'RECEPTION DESK';
    if (roles.includes('kitchen')) return 'HEAD CHEF';
    if (roles.includes('housekeeping')) return 'HOUSEKEEPING SUPERVISOR';
    if (roles.includes('finance')) return 'FINANCE CONTROLLER';
    return 'STAFF MEMBER';
  });

  readonly tenantLocation = computed(() => {
    const id = this.tenant().tenantId;
    if (id === 'tenant-starehe') return 'Diani, Kenya';
    if (id === 'tenant-mara') return 'Maasai Mara, Kenya';
    if (id === 'tenant-swahili-grill') return 'Diani Beach, Kenya';
    return 'Kenya';
  });

  readonly navItems: NavItem[] = [
    { label: 'Overview', route: '/', icon: 'dashboard', permission: 'overview:read' },
    { label: 'Services', route: '/services', icon: 'services', permission: 'services:publish' },
    { label: 'Rooms', route: '/rooms', icon: 'rooms', permission: 'rooms:status' },
    { label: 'Bookings', route: '/bookings', icon: 'bookings', permission: 'bookings:read' },
    { label: 'Kitchen orders', route: '/kitchen', icon: 'kitchen', permission: 'kitchen:update' },
    { label: 'Menu', route: '/menu', icon: 'menu', permission: 'menu:write' },
    { label: 'Team & shifts', route: '/staff', icon: 'staff', permission: 'staff:write' },
    { label: 'Suppliers', route: '/suppliers', icon: 'suppliers', permission: 'suppliers:write' },
    { label: 'Payments', route: '/payments', icon: 'payments', permission: 'payments:read' },
    { label: 'Guests / CRM', route: '/guests', icon: 'guests', permission: 'guests:read' },
    { label: 'Reports', route: '/reports', icon: 'reports', permission: 'reports:read' },
    { label: 'Brand & settings', route: '/settings/brand', icon: 'settings', permission: 'settings:brand:write' },
  ];

  readonly visibleNavItems = computed(() => {
    const hasLodging = this.capabilityService.has('lodging');
    const hasTableRes = this.capabilityService.has('tableReservations');

    return this.navItems
      .filter((item) => {
        if (item.permission && !this.authService.hasPermission(item.permission)) {
          return false;
        }
        if (item.route === '/rooms' && !hasLodging) {
          return false;
        }
        if (item.route === '/bookings' && !hasLodging && !hasTableRes) {
          return false;
        }
        return true;
      })
      .map((item) => {
        const label =
          item.route === '/bookings' && !hasLodging && hasTableRes ? 'Reservations' : item.label;
        return {
          ...item,
          label,
          route: withTenantPrefix(item.route, this.router.url),
        };
      });
  });

  isRootRoute(route: string): boolean {
    return route === '/' || route === withTenantPrefix('/', this.router.url);
  }

  toggleTenantSwitcher(): void {
    this.switcherOpen.update((open) => !open);
  }

  switchTenant(targetId: string): void {
    this.switcherOpen.set(false);
    const targetConfig = REGISTERED_TENANTS.find((t) => t.tenantId === targetId);
    if (targetConfig) {
      this.tenantConfigService.setTenant(targetConfig);
    }
    this.router.navigate(['/t', targetId]);
  }

  signOut(): void {
    this.authService.logout();
    this.router.navigate([withTenantPrefix('/auth/login', this.router.url)]);
  }
}
