import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { PlatformNavigation } from '../../navigation/platform-navigation/platform-navigation';

@Component({
  selector: 'app-platform-layout',
  standalone: true,
  imports: [CommonModule, PlatformNavigation, RouterOutlet],
  templateUrl: './platform-layout.html',
  styleUrl: './platform-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlatformLayout {
  private readonly router = inject(Router);

  private readonly routeUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  readonly breadcrumb = computed(() => {
    const url = this.routeUrl();
    if (url.startsWith('/onboarding')) return 'PLATFORM / ONBOARDING';
    if (url.startsWith('/plans')) return 'PLATFORM / PLANS & BILLING';
    if (url.startsWith('/analytics')) return 'PLATFORM / USAGE METRICS';
    if (url.startsWith('/features')) return 'PLATFORM / FEATURE CONTROLS';
    if (url.startsWith('/support')) return 'PLATFORM / SUPPORT INBOX';
    return 'PLATFORM / TENANTS';
  });
}
