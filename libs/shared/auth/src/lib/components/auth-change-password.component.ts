import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { withTenantPrefix } from '@org/shared-tenant';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'gst-auth-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="mx-auto max-w-md rounded-2xl border border-[#E8E5DF] bg-white p-8 shadow-sm">
      <div class="mb-6">
        <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-800">
          Security Action Required
        </p>
        <h1 class="mt-1 font-serif text-2xl font-normal text-[#1C1C1E]">
          Set a new password
        </h1>
        <p class="mt-1 text-xs text-[#737373]">
          Your account is using a temporary password. Choose a strong personal password (at least 12 characters) to continue.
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
          <label for="current-password" class="mb-1 block text-xs font-medium text-[#1C1C1E]">
            Temporary / Current Password
          </label>
          <input
            id="current-password"
            name="currentPassword"
            type="password"
            required
            autocomplete="current-password"
            [(ngModel)]="currentPassword"
            placeholder="Enter temporary password"
            class="w-full rounded-xl border border-[#E8E5DF] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1C1E] outline-none focus:ring-1 focus:ring-[#1C1C1E]"
          />
        </div>

        <div>
          <label for="new-password" class="mb-1 block text-xs font-medium text-[#1C1C1E]">
            New Password (min 12 characters)
          </label>
          <input
            id="new-password"
            name="newPassword"
            type="password"
            required
            minlength="12"
            autocomplete="new-password"
            [(ngModel)]="newPassword"
            placeholder="Create a strong password"
            class="w-full rounded-xl border border-[#E8E5DF] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1C1E] outline-none focus:ring-1 focus:ring-[#1C1C1E]"
          />
        </div>

        <div>
          <label for="confirm-password" class="mb-1 block text-xs font-medium text-[#1C1C1E]">
            Confirm New Password
          </label>
          <input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            required
            minlength="12"
            autocomplete="new-password"
            [(ngModel)]="confirmPassword"
            placeholder="Re-enter your new password"
            class="w-full rounded-xl border border-[#E8E5DF] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1C1E] outline-none focus:ring-1 focus:ring-[#1C1C1E]"
          />
        </div>

        <button
          type="submit"
          [disabled]="isSubmitting() || !currentPassword || newPassword.length < 12 || newPassword !== confirmPassword"
          class="w-full rounded-xl bg-[#1C1C1E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {{ isSubmitting() ? 'Updating password...' : 'Update password & continue' }}
        </button>
      </form>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthChangePasswordComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  private resolveReturnUrl(): string {
    const raw = this.route.snapshot.queryParams?.['returnUrl'];
    if (
      typeof raw === 'string' &&
      raw.startsWith('/') &&
      !raw.startsWith('//') &&
      !raw.includes('/auth/change-password') &&
      !raw.includes('/auth/login')
    ) {
      return raw;
    }
    return withTenantPrefix('/', this.router.url);
  }

  onSubmit(): void {
    if (this.isSubmitting()) return;
    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage.set('New passwords do not match.');
      return;
    }
    if (this.newPassword.length < 12) {
      this.errorMessage.set('Password must be at least 12 characters long.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.authService.changeAdminPassword(this.currentPassword, this.newPassword).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        void this.router.navigateByUrl(this.resolveReturnUrl());
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err?.message || 'Unable to change password. Please try again.');
      },
    });
  }
}
