import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '@org/shared-auth';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen w-full bg-[#FAF8F5] text-[#1C1C1E] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div class="w-full max-w-md mx-auto bg-white rounded-[32px] border border-[#E8E5DF] p-8 sm:p-10 shadow-sm">
        <div class="mb-6">
          <span class="font-serif text-2xl tracking-tight text-[#1C1C1E] lowercase select-none">
            {{ wordmark() }}
          </span>
        </div>

        <h1 class="font-serif text-3xl text-[#1C1C1E] tracking-tight leading-snug">
          Set new password.
        </h1>
        <p class="text-[#737373] text-sm mt-2 mb-6">
          Choose a secure password of at least 8 characters.
        </p>

        @if (success()) {
          <div role="status" class="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800 space-y-2">
            <p class="font-medium text-sm">Password Updated</p>
            <p class="leading-relaxed">
              Your password has been successfully reset. You may now sign in with your new credentials.
            </p>
            <div class="pt-3">
              <a
                routerLink="/login"
                class="inline-block rounded-xl bg-[#1C1C1E] px-4 py-2.5 text-center text-xs font-medium text-white transition hover:bg-black"
              >
                Sign In
              </a>
            </div>
          </div>
        } @else {
          @if (errorMessage()) {
            <div role="alert" class="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
              {{ errorMessage() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="space-y-4">
            <div>
              <label for="password" class="block text-xs font-medium text-[#737373] mb-1.5">
                New password
              </label>
              <input
                id="password"
                type="password"
                formControlName="password"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                class="w-full rounded-xl border border-[#E8E5DF] bg-white px-4 py-3 text-sm text-[#1C1C1E] focus:border-[#1C1C1E] focus:outline-none transition"
              />
            </div>

            <div>
              <label for="confirmPassword" class="block text-xs font-medium text-[#737373] mb-1.5">
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                type="password"
                formControlName="confirmPassword"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                class="w-full rounded-xl border border-[#E8E5DF] bg-white px-4 py-3 text-sm text-[#1C1C1E] focus:border-[#1C1C1E] focus:outline-none transition"
              />
            </div>

            <button
              type="submit"
              [disabled]="loading()"
              class="w-full !mt-6 bg-[#1C1C1E] hover:bg-black disabled:bg-[#737373] text-white text-sm font-medium py-3.5 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-sm active:scale-[0.99]"
            >
              @if (loading()) {
                <span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                <span>Saving...</span>
              } @else {
                <span>Update password</span>
                <span aria-hidden="true">&rarr;</span>
              }
            </button>
          </form>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberResetPasswordComponent {
  private readonly authService = inject(AuthService);
  private readonly tenantConfigService = inject(TenantConfigService);
  private readonly route = inject(ActivatedRoute);

  readonly tenant = this.tenantConfigService.tenant;
  readonly wordmark = computed(() => this.tenant().branding.wordmarkText || 'starehe');

  readonly loading = signal(false);
  readonly success = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    confirmPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  onSubmit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    const { password, confirmPassword } = this.form.getRawValue();
    if (password !== confirmPassword) {
      this.errorMessage.set('Passwords do not match. Please verify both fields.');
      return;
    }

    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.errorMessage.set('Invalid or expired password reset link. Please request a new one.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    const tenantId = this.tenant().tenantId;

    this.authService.resetPassword(tenantId, token, password).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(
          err?.error?.message ?? 'Password reset link is invalid or has expired. Please try again.'
        );
      },
    });
  }
}
