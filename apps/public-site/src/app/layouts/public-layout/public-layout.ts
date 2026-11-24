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
import { CapabilityService, TerminologyService } from '@org/shared-tenant';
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
  readonly capability = inject(CapabilityService);
  readonly terminology = inject(TerminologyService);

  readonly currentYear = new Date().getFullYear();
  readonly mobileMenuOpen = signal(false);
  readonly memberPortalUrl = environment.memberPortalUrl;
  readonly memberLoginUrl = `${environment.memberPortalUrl}/login`;

  readonly navItems = computed<readonly NavItem[]>(() => {
    const items: NavItem[] = [
      { label: 'Our story', path: '/story' },
    ];
    if (this.capability.has('lodging')) {
      items.push({ label: 'Stay', path: '/stay' });
    }
    items.push({ label: 'Dine', path: '/dine' });
    items.push({ label: 'Experiences', path: '/experiences' });
    items.push({ label: 'Gallery', path: '/gallery' });
    return items;
  });

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  /** The design uses "Ask your concierge" on the home page and "Concierge" elsewhere. */
  readonly conciergeLabel = computed(() =>
    this.url().split(/[?#]/)[0] === '/' ? 'Ask your concierge' : 'Concierge'
  );

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
