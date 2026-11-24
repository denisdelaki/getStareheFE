import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '@org/shared-auth';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-mfa',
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
          Two-step verification.
        </h1>
        <p class="text-[#737373] text-sm mt-2 mb-6">
          Enter the 6-digit verification code sent to your registered authenticator or phone.
        </p>

        @if (errorMessage()) {
          <div role="alert" class="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="space-y-4">
          <div>
            <label for="code" class="block text-xs font-medium text-[#737373] mb-1.5">
              6-digit verification code
            </label>
            <input
              id="code"
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="6"
              formControlName="code"
              placeholder="123456"
              autocomplete="one-time-code"
              class="w-full rounded-xl border border-[#E8E5DF] bg-white px-4 py-3 text-center tracking-widest text-lg font-medium text-[#1C1C1E] placeholder:text-[#A1A1AA] focus:border-[#1C1C1E] focus:outline-none transition"
              [class.border-red-400]="form.controls.code.touched && form.controls.code.invalid"
            />
            @if (form.controls.code.touched && form.controls.code.invalid) {
              <p class="mt-1 text-center text-[11px] text-red-600">Please enter a valid 6-digit code.</p>
            }
          </div>

          <button
            type="submit"
            [disabled]="loading()"
            class="w-full !mt-6 bg-[#1C1C1E] hover:bg-black disabled:bg-[#737373] text-white text-sm font-medium py-3.5 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-sm active:scale-[0.99]"
          >
            @if (loading()) {
              <span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
              <span>Verifying...</span>
            } @else {
              <span>Verify & Continue</span>
              <span aria-hidden="true">&rarr;</span>
            }
          </button>

          <div class="!mt-4 text-center text-xs">
            <a routerLink="/login" class="text-[#737373] hover:text-[#1C1C1E] transition">
              Back to Sign in
            </a>
          </div>
        </form>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberMfaComponent {
  private readonly authService = inject(AuthService);
  private readonly tenantConfigService = inject(TenantConfigService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly tenant = this.tenantConfigService.tenant;
  readonly wordmark = computed(() => this.tenant().branding.wordmarkText || 'starehe');

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    code: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{6}$/)],
    }),
  });

  get mfaToken(): string | null {
    return this.route.snapshot.queryParamMap.get('mfaToken');
  }

  get returnUrl(): string {
    return this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.mfaToken) {
      this.errorMessage.set('MFA session expired. Please sign in again.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const tenantId = this.tenant().tenantId;
    const code = this.form.getRawValue().code.trim();

    this.authService.verifyMfa(tenantId, this.mfaToken, code).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(
          err?.error?.message ?? 'Invalid verification code. Please check and try again.'
        );
      },
    });
  }
}
