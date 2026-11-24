import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '@org/shared-auth';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-verify',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen w-full bg-[#FAF8F5] text-[#1C1C1E] flex items-center justify-center p-6">
      <div class="w-full max-w-md bg-white rounded-[32px] border border-[#E8E5DF] p-8 text-center shadow-sm">
        <div class="mb-4">
          <span class="font-serif text-2xl tracking-tight text-[#1C1C1E] lowercase select-none">
            {{ wordmark() }}
          </span>
        </div>

        @if (loading()) {
          <div class="py-8">
            <span class="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#1C1C1E] border-t-transparent"></span>
            <p class="mt-4 font-serif text-lg text-[#1C1C1E]">Verifying your email...</p>
          </div>
        } @else if (success()) {
          <div class="py-6 space-y-3">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <span class="text-xl">&check;</span>
            </div>
            <h1 class="font-serif text-2xl text-[#1C1C1E]">Email Verified</h1>
            <p class="text-xs text-[#737373] leading-relaxed">
              Your email address has been verified. You now have full access to your member privileges.
            </p>
            <div class="pt-4">
              <a
                routerLink="/login"
                class="inline-block w-full rounded-xl bg-[#1C1C1E] py-3 text-center text-xs font-medium text-white transition hover:bg-black"
              >
                Sign In
              </a>
            </div>
          </div>
        } @else {
          <div class="py-6 space-y-3">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <span class="text-xl">&times;</span>
            </div>
            <h1 class="font-serif text-2xl text-[#1C1C1E]">Verification Failed</h1>
            <p class="text-xs text-[#737373] leading-relaxed">{{ error() }}</p>
            <div class="pt-4">
              <a
                routerLink="/login"
                class="inline-block w-full rounded-xl bg-[#1C1C1E] py-3 text-center text-xs font-medium text-white transition hover:bg-black"
              >
                Return to Sign In
              </a>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberVerifyComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly tenantConfigService = inject(TenantConfigService);
  private readonly route = inject(ActivatedRoute);

  readonly tenant = this.tenantConfigService.tenant;
  readonly wordmark = computed(() => this.tenant().branding.wordmarkText || 'starehe');

  readonly loading = signal(true);
  readonly success = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    const tenantId = this.tenant().tenantId;

    if (!token) {
      this.loading.set(false);
      this.error.set('Missing verification token. Please click the full link sent to your email.');
      return;
    }

    this.authService.verifyEmail(tenantId, token).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err?.error?.message ?? 'This verification link is invalid or has expired.'
        );
      },
    });
  }
}
