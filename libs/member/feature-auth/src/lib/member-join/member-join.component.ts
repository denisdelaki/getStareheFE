import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '@org/shared-auth';
import { CapabilityService, TenantConfigService, withTenantPrefix } from '@org/shared-tenant';
import type { SocialProvider } from '../member-login/member-login.component';

@Component({
  selector: 'lib-member-join',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NgOptimizedImage],
  templateUrl: './member-join.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberJoinComponent {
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

  readonly authImageUrl = computed(() => {
    return (
      this.tenant().branding.authImageUrl ??
      this.tenant().branding.heroImageUrl ??
      '/assets/images/auth/login-hero-suite.webp'
    );
  });

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phone: new FormControl('', { nonNullable: true }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(12)],
    }),
    marketingConsent: new FormControl(false, { nonNullable: true }),
    referralCode: new FormControl('', { nonNullable: true }),
  });

  get returnUrl(): string | undefined {
    return this.route.snapshot.queryParamMap.get('returnUrl') || undefined;
  }

  tenantRoute(path: string): string {
    return withTenantPrefix(path, this.router.url);
  }

  onSocialSignup(provider: SocialProvider): void {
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
    this.successMessage.set(null);

    const values = this.form.getRawValue();
    const tenantId = this.tenant().tenantId;

    this.authService
      .registerMember(tenantId, {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || undefined,
        password: values.password,
        marketingConsent: values.marketingConsent,
        referralCode: values.referralCode.trim() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          if (res?.isEmailVerified) {
            this.router.navigateByUrl(this.returnUrl ?? this.tenantRoute('/'));
          } else {
            this.successMessage.set(
              `Welcome! A verification link has been sent to ${values.email}. Please verify your email to unlock all member privileges.`
            );
          }
        },
        error: (err) => {
          this.submitting.set(false);
          const code = err?.error?.code ?? err?.code;
          const fields = err?.error?.fields ?? err?.fields;
          const fieldMsg =
            Array.isArray(fields) && fields.length > 0 ? fields[0]?.message : undefined;
          if (code === 'EMAIL_ALREADY_EXISTS') {
            this.errorMessage.set(
              'An account with this email address already exists. Please sign in or reset your password.'
            );
          } else {
            this.errorMessage.set(
              fieldMsg ??
                err?.error?.message ??
                err?.message ??
                'Registration could not be completed. Please try again.'
            );
          }
        },
      });
  }
}
