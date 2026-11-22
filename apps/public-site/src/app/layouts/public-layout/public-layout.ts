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

  readonly currentYear = new Date().getFullYear();
  readonly mobileMenuOpen = signal(false);
  readonly memberPortalUrl = environment.memberPortalUrl;

  readonly navItems: readonly NavItem[] = [
    { label: 'Our story', path: '/story' },
    { label: 'Stay', path: '/stay' },
    { label: 'Dine', path: '/dine' },
    { label: 'Experiences', path: '/experiences' },
    { label: 'Gallery', path: '/gallery' },
  ];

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
