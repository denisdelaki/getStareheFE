import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '@org/shared-auth';
import { CapabilityService, TenantConfigService, withTenantPrefix } from '@org/shared-tenant';

export type SocialProvider = 'google' | 'apple';

@Component({
  selector: 'lib-member-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NgOptimizedImage],
  templateUrl: './member-login.component.html',
  styleUrl: './member-login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberLoginComponent {
  private readonly authService = inject(AuthService);
  private readonly tenantConfigService = inject(TenantConfigService);
  private readonly capabilityService = inject(CapabilityService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly tenant = this.tenantConfigService.tenant;
  readonly isLodging = this.capabilityService.isLodging;

  readonly wordmark = computed(() => this.tenant().branding.wordmarkText || 'starehe');
  readonly programName = computed(() => {
    const raw = this.tenant().loyalty.programName;
    return raw || (this.isLodging() ? 'Starehe Circle' : 'Diner’s Circle');
  });

  readonly heading = computed(() => {
    return this.isLodging()
      ? 'Welcome to your circle.'
      : `Welcome to your ${this.programName().toLowerCase()}.`;
  });

  readonly subtitle = computed(() => {
    return this.isLodging()
      ? 'A more personal stay starts here.'
      : 'A more personal table starts here.';
  });

  readonly footerTagline = computed(() => {
    return this.isLodging()
      ? 'Your preferences, your points, your kind of escape.'
      : 'Your preferences, your points, your kind of flavour.';
  });

  readonly authImageUrl = computed(() => {
    return (
      this.tenant().branding.authImageUrl ??
      this.tenant().branding.heroImageUrl ??
      '/assets/images/auth/login-hero-suite.webp'
    );
  });

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly lockoutMinutes = signal<number | null>(null);

  readonly form = new FormGroup({
    identifier: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
  });

  constructor() {
    const errorParam = this.route.snapshot.queryParamMap.get('error');
    const provider = this.route.snapshot.queryParamMap.get('provider');
    const providerLabel = provider === 'apple' ? 'Apple' : provider === 'google' ? 'Google' : 'Social';
    if (errorParam === 'session_expired') {
      this.errorMessage.set('Your session expired. Please sign in again.');
    } else if (errorParam === 'tenant_mismatch') {
      this.errorMessage.set('Please sign in to access this venue.');
    } else if (errorParam === 'provider_not_configured') {
      this.errorMessage.set(
        `${providerLabel} sign-in is not configured yet. Please sign in or register with email.`
      );
    } else if (errorParam === 'social_cancelled') {
      this.errorMessage.set(`${providerLabel} sign-in was cancelled.`);
    } else if (errorParam === 'email_not_verified') {
      this.errorMessage.set(
        `Please verify your email address with ${providerLabel} before signing in.`
      );
    } else if (errorParam === 'social_auth_failed') {
      this.errorMessage.set(`Unable to complete ${providerLabel} sign-in. Please try again.`);
    }
  }

  get returnUrl(): string | undefined {
    return this.route.snapshot.queryParamMap.get('returnUrl') || undefined;
  }

  tenantRoute(path: string): string {
    return withTenantPrefix(path, this.router.url);
  }

  onSocialLogin(provider: SocialProvider): void {
    const tenantId = this.tenant().tenantId;
    this.authService.redirectToSocialLogin(tenantId, provider, this.returnUrl);
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    this.lockoutMinutes.set(null);

    const { identifier, password } = this.form.getRawValue();
    const tenantId = this.tenant().tenantId;

    this.authService
      .loginMember(tenantId, {
        identifier: identifier.trim(),
        password,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          const target = this.returnUrl ?? this.tenantRoute('/');
          this.router.navigateByUrl(target);
        },
        error: (err) => {
          this.submitting.set(false);
          const errorCode = err?.error?.code ?? err?.code ?? err?.message;

          if (errorCode === 'MFA_REQUIRED') {
            const mfaToken = err?.mfaToken ?? err?.error?.mfaToken;
            this.router.navigate([this.tenantRoute('/mfa')], {
              queryParams: {
                mfaToken,
                returnUrl: this.returnUrl,
              },
            });
            return;
          }

          if (errorCode === 'RATE_LIMIT_EXCEEDED') {
            const minutes = err?.error?.lockoutMinutes ?? err?.lockoutMinutes ?? 15;
            this.lockoutMinutes.set(minutes);
            this.errorMessage.set(
              `Too many failed attempts. Account is temporarily locked. Please try again in ${minutes} minutes.`
            );
          } else if (errorCode === 'EMAIL_NOT_VERIFIED') {
            this.errorMessage.set(
              'Please verify your email address to continue. We sent a verification link to your inbox.'
            );
          } else if (errorCode === 'INVALID_CREDENTIALS') {
            this.errorMessage.set(
              "We couldn't sign you in with those details. Please check your credentials and try again."
            );
          } else {
            this.errorMessage.set(
              err?.error?.message ?? err?.message ?? 'An unexpected error occurred. Please try again.'
            );
          }
        },
      });
  }
}
