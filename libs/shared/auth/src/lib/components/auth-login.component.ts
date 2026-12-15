import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { withTenantPrefix } from '@org/shared-tenant';
import { AuthService } from '../services/auth.service';
import { PlatformAuthService } from '../services/platform-auth.service';

@Component({
  selector: 'gst-auth-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="mx-auto max-w-md rounded-2xl border border-[#E8E5DF] bg-white p-8 shadow-sm">
      <div class="mb-6">
        <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#737373]">
          {{ audience === 'platform' ? 'Platform Control Plane' : 'Property Operations' }}
        </p>
        <h1 class="mt-1 font-serif text-2xl font-normal text-[#1C1C1E]">Sign in</h1>
        <p class="mt-1 text-xs text-[#737373]">
          Use your {{ audience === 'platform' ? 'platform operator' : 'staff' }} credentials to continue.
        </p>
      </div>

      @if (errorMessage()) {
        <div
          role="alert"
          class="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          {{ errorMessage() }}
        </div>
      }

      <form (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label for="auth-identifier" class="mb-1 block text-xs font-medium text-[#1C1C1E]">
            Email address
          </label>
          <input
            id="auth-identifier"
            name="identifier"
            type="email"
            required
            autocomplete="username"
            [(ngModel)]="identifier"
            placeholder="name@company.com"
            class="w-full rounded-xl border border-[#E8E5DF] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1C1E] outline-none focus:ring-1 focus:ring-[#1C1C1E]"
          />
        </div>

        <div>
          <label for="auth-password" class="mb-1 block text-xs font-medium text-[#1C1C1E]">
            Password
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            required
            autocomplete="current-password"
            [(ngModel)]="password"
            placeholder="Enter your password"
            class="w-full rounded-xl border border-[#E8E5DF] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1C1E] outline-none focus:ring-1 focus:ring-[#1C1C1E]"
          />
        </div>

        <button
          type="submit"
          [disabled]="isSubmitting() || !identifier.trim() || !password"
          class="w-full rounded-xl bg-[#1C1C1E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {{ isSubmitting() ? 'Signing in...' : 'Sign in' }}
        </button>
      </form>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLoginComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly platformAuthService = inject(PlatformAuthService);

  readonly audience: 'admin' | 'platform' =
    this.route.snapshot.data?.['audience'] === 'platform' ? 'platform' : 'admin';

  identifier = '';
  password = '';
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    if (this.audience === 'platform' && this.platformAuthService.isAuthenticated()) {
      void this.router.navigateByUrl(this.resolveReturnUrl());
    } else if (this.audience === 'admin' && this.authService.isAuthenticated()) {
      void this.router.navigateByUrl(this.resolveReturnUrl());
    }
  }

  private resolveReturnUrl(): string {
    const raw = this.route.snapshot.queryParams?.['returnUrl'];
    if (
      typeof raw === 'string' &&
      raw.startsWith('/') &&
      !raw.startsWith('//') &&
      !raw.includes('/auth/login') &&
      !raw.endsWith('/login')
    ) {
      return raw;
    }
    return this.audience === 'platform' ? '/' : withTenantPrefix('/', this.router.url);
  }

  onSubmit(): void {
    if (this.isSubmitting() || !this.identifier.trim() || !this.password) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const returnUrl = this.resolveReturnUrl();

    if (this.audience === 'platform') {
      this.platformAuthService
        .loginWithCredentials({ email: this.identifier.trim(), password: this.password })
        .subscribe({
          next: () => {
            this.isSubmitting.set(false);
            void this.router.navigateByUrl(returnUrl);
          },
          error: (err) => {
            this.isSubmitting.set(false);
            this.errorMessage.set(err?.message || 'Invalid credentials. Please try again.');
          },
        });
      return;
    }

    this.authService
      .loginAdmin({ identifier: this.identifier.trim(), password: this.password })
      .subscribe({
        next: (user) => {
          this.isSubmitting.set(false);
          if (user?.mustChangePassword) {
            void this.router.navigate([withTenantPrefix('/auth/change-password', this.router.url)], {
              queryParams: returnUrl ? { returnUrl } : undefined,
            });
            return;
          }
          void this.router.navigateByUrl(returnUrl);
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(err?.message || 'Invalid credentials. Please try again.');
        },
      });
  }
}
