import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '@org/shared-auth';
import { TenantConfigService, withTenantPrefix } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-social-callback',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen w-full bg-[#FAF8F5] text-[#1C1C1E] flex items-center justify-center p-6">
      <div class="w-full max-w-md bg-white rounded-2xl border border-[#E8E5DF] p-8 text-center shadow-sm">
        @if (loading()) {
          <div class="flex flex-col items-center justify-center py-6">
            <span class="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#1C1C1E] border-t-transparent"></span>
            <p class="mt-4 font-serif text-lg text-[#1C1C1E]">Completing sign in...</p>
            <p class="mt-1 text-xs text-[#737373]">Connecting securely with your provider</p>
          </div>
        } @else if (error()) {
          <div class="py-4">
            <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <span class="text-xl">&times;</span>
            </div>
            <h2 class="font-serif text-xl text-[#1C1C1E]">Authentication Failed</h2>
            <p class="mt-2 text-xs text-[#737373] leading-relaxed">{{ error() }}</p>
            <a
              [routerLink]="loginRoute"
              class="mt-6 inline-block w-full rounded-xl bg-[#1C1C1E] py-3 text-center text-xs font-medium text-white transition hover:bg-black"
            >
              Return to Sign In
            </a>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberSocialCallbackComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly tenantConfigService = inject(TenantConfigService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  get loginRoute(): string {
    return withTenantPrefix('/login', this.router.url);
  }

  ngOnInit(): void {
    const oauthError =
      this.route.snapshot.queryParamMap.get('error_description') ||
      this.route.snapshot.queryParamMap.get('error');
    if (oauthError) {
      this.loading.set(false);
      this.error.set(oauthError);
      return;
    }

    const grantCode =
      this.route.snapshot.queryParamMap.get('grantCode') ||
      this.route.snapshot.queryParamMap.get('code') ||
      '';
    if (!grantCode) {
      this.loading.set(false);
      this.error.set('No authorization grant found. Please try signing in again.');
      return;
    }

    const rawReturnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const returnUrl = rawReturnUrl
      ? rawReturnUrl.startsWith('/t/')
        ? rawReturnUrl
        : withTenantPrefix(rawReturnUrl, this.router.url)
      : withTenantPrefix('/', this.router.url);
    const tenantId = this.tenantConfigService.tenantId();

    this.authService.exchangeSocialGrant(tenantId, grantCode).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err?.error?.message ??
            err?.message ??
            'We were unable to complete authentication with your provider. Please try again.'
        );
      },
    });
  }
}
