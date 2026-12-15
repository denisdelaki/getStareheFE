import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { ChatbotFeatureWidget } from '@org/chatbot-feature-widget';
import { SharedUiButton } from '@org/shared-ui-button';
import {
  CapabilityService,
  TenantConfigService,
  TerminologyService,
  withTenantPrefix,
} from '@org/shared-tenant';
import { environment } from '../../../environments/environment';

interface NavItem {
  readonly label: string;
  readonly path: string;
}

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    SharedUiButton,
    ChatbotFeatureWidget,
  ],
  templateUrl: './public-layout.html',
  styleUrl: './public-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicLayout {
  private readonly router = inject(Router);
  private readonly tenantConfigService = inject(TenantConfigService);
  readonly capability = inject(CapabilityService);
  readonly terminology = inject(TerminologyService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly currentYear = new Date().getFullYear();
  readonly mobileMenuOpen = signal(false);
  readonly memberPortalUrl = computed(
    () => this.tenant().urls.memberPortal || environment.memberPortalUrl
  );
  readonly memberLoginUrl = computed(
    () => `${this.memberPortalUrl().replace(/\/$/, '')}/login`
  );

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  navRoute(path: string): string {
    return withTenantPrefix(path, this.url());
  }

  readonly navItems = computed<readonly NavItem[]>(() => {
    const currentUrl = this.url();
    const items: NavItem[] = [
      { label: 'Our story', path: withTenantPrefix('/story', currentUrl) },
    ];
    if (this.capability.has('lodging')) {
      items.push({ label: 'Stay', path: withTenantPrefix('/stay', currentUrl) });
    }
    items.push({ label: 'Dine', path: withTenantPrefix('/dine', currentUrl) });
    items.push({ label: 'Experiences', path: withTenantPrefix('/experiences', currentUrl) });
    items.push({ label: 'Gallery', path: withTenantPrefix('/gallery', currentUrl) });
    return items;
  });

  /** The design uses "Ask your concierge" on the home page and "Concierge" elsewhere. */
  readonly conciergeLabel = computed(() => {
    const cleanPath = this.url().split(/[?#]/)[0];
    const isHome = cleanPath === '/' || cleanPath === withTenantPrefix('/', cleanPath);
    return isHome ? 'Ask your concierge' : 'Concierge';
  });

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
