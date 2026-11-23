import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { PlatformAuthService } from '@org/shared-auth';

interface PlatformNavItem {
  id: string;
  label: string;
  route: string;
  icon: string;
  exact: boolean;
}

@Component({
  selector: 'app-platform-navigation',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './platform-navigation.html',
  styleUrl: './platform-navigation.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlatformNavigation {
  private readonly auth = inject(PlatformAuthService);
  private readonly router = inject(Router);

  readonly user = this.auth.currentUser;

  readonly roleDisplay = computed(() => {
    const roles = this.user()?.roles || ['platform_owner'];
    if (roles.includes('platform_owner')) return 'PLATFORM OWNER';
    if (roles.includes('platform_billing')) return 'PLATFORM BILLING';
    if (roles.includes('platform_support')) return 'PLATFORM SUPPORT';
    return 'PLATFORM ADMIN';
  });

  readonly navItems: PlatformNavItem[] = [
    {
      id: 'tenants',
      label: 'Tenants',
      route: '/',
      exact: true,
      icon: 'grid',
    },
    {
      id: 'onboarding',
      label: 'Onboarding',
      route: '/onboarding',
      exact: false,
      icon: 'steps',
    },
    {
      id: 'plans',
      label: 'Plans & billing',
      route: '/plans',
      exact: false,
      icon: 'billing',
    },
    {
      id: 'analytics',
      label: 'Usage metrics',
      route: '/analytics',
      exact: false,
      icon: 'metrics',
    },
    {
      id: 'features',
      label: 'Feature controls',
      route: '/features',
      exact: false,
      icon: 'features',
    },
    {
      id: 'support',
      label: 'Support inbox',
      route: '/support',
      exact: false,
      icon: 'support',
    },
  ];

  signOut(): void {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }
}
