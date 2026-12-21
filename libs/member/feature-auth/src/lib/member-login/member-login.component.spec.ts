import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { MemberLoginComponent } from './member-login.component';
import { AuthService, AuthUser } from '@org/shared-auth';
import {
  TENANT_STAREHE,
  TENANT_SWAHILI_GRILL,
  TenantConfigService,
} from '@org/shared-tenant';

describe('MemberLoginComponent', () => {
  let component: MemberLoginComponent;
  let fixture: ComponentFixture<MemberLoginComponent>;
  let tenantConfigService: TenantConfigService;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberLoginComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    tenantConfigService = TestBed.inject(TenantConfigService);
    tenantConfigService.setTenant(TENANT_STAREHE);

    authService = TestBed.inject(AuthService);

    fixture = TestBed.createComponent(MemberLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the exact Figma copy for hotel tenants', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('starehe');
    expect(el.textContent).toContain('Welcome to your circle.');
    expect(el.textContent).toContain('A more personal stay starts here.');
    expect(el.textContent).toContain('Continue with Google');
    expect(el.textContent).toContain('Continue with Apple');
    expect(el.textContent).toContain('OR CONTINUE WITH EMAIL / PHONE');
    expect(el.textContent).toContain('Email or mobile number');
    expect(el.textContent).toContain('Password');
    expect(el.textContent).toContain('Sign in');
    expect(el.textContent).toContain('Forgot password?');
    expect(el.textContent).toContain('New here? Join Starehe Circle');
    expect(el.textContent).toContain('Your preferences, your points, your kind of escape.');
  });

  it('should adapt copy cleanly for dining-only tenants', () => {
    tenantConfigService.setTenant(TENANT_SWAHILI_GRILL);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('swahili grill');
    expect(el.textContent).toContain('A more personal table starts here.');
    expect(el.textContent).toContain('Your preferences, your points, your kind of flavour.');
    expect(el.textContent).toContain('New here? Join Swahili Table Club');
  });

  it('should not submit if form is invalid', () => {
    const loginSpy = jest.spyOn(authService, 'loginMember');
    component.onSubmit();
    expect(loginSpy).not.toHaveBeenCalled();
    expect(component.form.invalid).toBe(true);
  });

  it('should call loginMember on valid form submission', () => {
    const dummyAuthResponse: AuthUser = {
      id: 'usr_test_1',
      email: 'amelia.reed@example.com',
      firstName: 'Amelia',
      lastName: 'Reed',
      roles: ['member'],
      permissions: ['view:member-portal'],
      tenantId: TENANT_STAREHE.tenantId,
      isEmailVerified: true,
    };

    const loginSpy = jest
      .spyOn(authService, 'loginMember')
      .mockReturnValue(of(dummyAuthResponse));

    component.form.setValue({
      identifier: 'amelia.reed@example.com',
      password: 'Pass123!',
    });

    component.onSubmit();

    expect(loginSpy).toHaveBeenCalledWith(
      TENANT_STAREHE.tenantId,
      {
        identifier: 'amelia.reed@example.com',
        password: 'Pass123!',
      }
    );
    expect(component.submitting()).toBe(false);
  });

  it('should display non-leaky error on INVALID_CREDENTIALS', () => {
    jest.spyOn(authService, 'loginMember').mockReturnValue(
      throwError(() => ({
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      }))
    );

    component.form.setValue({
      identifier: 'amelia.reed@example.com',
      password: 'WrongPassword!',
    });

    component.onSubmit();
    fixture.detectChanges();

    expect(component.errorMessage()).toContain("We couldn't sign you in with those details");
    const alertEl = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alertEl?.textContent).toContain("We couldn't sign you in with those details");
  });

  it('should display lockout message on RATE_LIMIT_EXCEEDED', () => {
    jest.spyOn(authService, 'loginMember').mockReturnValue(
      throwError(() => ({
        error: { code: 'RATE_LIMIT_EXCEEDED', lockoutMinutes: 15 },
      }))
    );

    component.form.setValue({
      identifier: 'locked.user@example.com',
      password: 'WrongPassword!',
    });

    component.onSubmit();
    fixture.detectChanges();

    expect(component.lockoutMinutes()).toBe(15);
    expect(component.errorMessage()).toContain('locked');
    expect(component.errorMessage()).toContain('15 minutes');
  });

  it('should trigger social login with provider', () => {
    const socialSpy = jest.spyOn(authService, 'redirectToSocialLogin').mockImplementation();
    component.onSocialLogin('google');
    expect(socialSpy).toHaveBeenCalledWith(TENANT_STAREHE.tenantId, 'google', undefined);
  });
});
