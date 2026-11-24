import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '@org/shared-auth';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-forgot-password',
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
          Reset password.
        </h1>
        <p class="text-[#737373] text-sm mt-2 mb-6">
          Enter your registered email address or mobile number. We’ll send you instructions to reset your password.
        </p>

        @if (submitted()) {
          <div role="status" class="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-800 space-y-2">
            <p class="font-medium text-sm text-[#1C1C1E]">Check your messages</p>
            <p class="leading-relaxed text-[#737373]">
              If an account is associated with that detail, a reset link has been dispatched. Please check your inbox or SMS.
            </p>
            <div class="pt-3">
              <a
                routerLink="/login"
                class="inline-block rounded-xl bg-[#1C1C1E] px-4 py-2.5 text-center text-xs font-medium text-white transition hover:bg-black"
              >
                Return to Sign In
              </a>
            </div>
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="space-y-4">
            <div>
              <label for="identifier" class="block text-xs font-medium text-[#737373] mb-1.5">
                Email or mobile number
              </label>
              <input
                id="identifier"
                type="text"
                formControlName="identifier"
                placeholder="amelia.reed@example.com"
                autocomplete="username"
                class="w-full rounded-xl border border-[#E8E5DF] bg-white px-4 py-3 text-sm text-[#1C1C1E] placeholder:text-[#A1A1AA] focus:border-[#1C1C1E] focus:outline-none transition"
                [class.border-red-400]="form.controls.identifier.touched && form.controls.identifier.invalid"
              />
              @if (form.controls.identifier.touched && form.controls.identifier.invalid) {
                <p class="mt-1 text-[11px] text-red-600">Please provide a valid email or phone number.</p>
              }
            </div>

            <button
              type="submit"
              [disabled]="loading()"
              class="w-full !mt-6 bg-[#1C1C1E] hover:bg-black disabled:bg-[#737373] text-white text-sm font-medium py-3.5 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-sm active:scale-[0.99]"
            >
              @if (loading()) {
                <span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                <span>Sending reset link...</span>
              } @else {
                <span>Send reset link</span>
                <span aria-hidden="true">&rarr;</span>
              }
            </button>

            <div class="!mt-4 text-center text-xs">
              <a routerLink="/login" class="text-[#737373] hover:text-[#1C1C1E] underline transition">
                Back to Sign in
              </a>
            </div>
          </form>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberForgotPasswordComponent {
  private readonly authService = inject(AuthService);
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly wordmark = computed(() => this.tenant().branding.wordmarkText || 'starehe');

  readonly loading = signal(false);
  readonly submitted = signal(false);

  readonly form = new FormGroup({
    identifier: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
  });

  onSubmit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const tenantId = this.tenant().tenantId;
    const identifier = this.form.getRawValue().identifier.trim();

    this.authService.forgotPassword(tenantId, identifier).subscribe({
      next: () => {
        this.loading.set(false);
        this.submitted.set(true);
      },
      error: () => {
        // Non-leaky: even on error, show submitted to prevent enumeration
        this.loading.set(false);
        this.submitted.set(true);
      },
    });
  }
}
