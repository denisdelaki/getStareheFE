import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  CapabilityService,
  TerminologyService,
  TenantConfigService,
  TenantThemeService,
  withTenantPrefix,
} from '@org/shared-tenant';
import { MemberStoreService } from '@org/member-data-access';
import { ChatbotFeatureWidget } from '@org/chatbot-feature-widget';
import { AuthService } from '@org/shared-auth';

@Component({
  selector: 'app-member-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    ChatbotFeatureWidget,
  ],
  templateUrl: './member-layout.html',
  styleUrl: './member-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberLayout implements OnInit {
  private readonly router = inject(Router);
  private readonly tenantConfigService = inject(TenantConfigService);
  private readonly themeService = inject(TenantThemeService);
  private readonly memberStore = inject(MemberStoreService);
  private readonly authService = inject(AuthService);
  readonly capability = inject(CapabilityService);
  readonly terminology = inject(TerminologyService);

  readonly tenant = this.tenantConfigService.tenant;

  navRoute(path: string): string {
    return withTenantPrefix(path, this.router.url);
  }
  readonly profile = this.memberStore.profile;
  readonly mobileMenuOpen = signal(false);

  readonly greeting = computed(() => {
    const hour = new Date().getHours();
    const name = this.profile().firstName;
    if (hour < 12) return `Good morning, ${name}`;
    if (hour < 18) return `Good afternoon, ${name}`;
    return `Good evening, ${name}`;
  });

  readonly topbarBreadcrumb = computed(() => {
    const t = this.tenant();
    const wordmark = t.branding.wordmarkText.toUpperCase();
    const prog = t.branding.programName.toUpperCase();
    const secondary = t.branding.secondaryHeaderLabel || 'YOUR PERSONAL RETREAT';
    return `${wordmark} ${prog} / ${secondary}`;
  });

  ngOnInit(): void {
    this.themeService.applyTenantConfig(this.tenant());
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  onLogout(): void {
    this.authService.logout();
    void this.router.navigate([withTenantPrefix('/login', this.router.url)]);
  }
}
