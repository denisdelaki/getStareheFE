import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { MemberJoinComponent } from './member-join.component';
import { AuthService, AuthUser } from '@org/shared-auth';
import { TENANT_STAREHE, TenantConfigService } from '@org/shared-tenant';

describe('MemberJoinComponent', () => {
  let component: MemberJoinComponent;
  let fixture: ComponentFixture<MemberJoinComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberJoinComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    const tenantConfigService = TestBed.inject(TenantConfigService);
    tenantConfigService.setTenant(TENANT_STAREHE);

    authService = TestBed.inject(AuthService);

    fixture = TestBed.createComponent(MemberJoinComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have invalid form initially', () => {
    expect(component.form.valid).toBe(false);
  });

  it('should register member and display verification prompt if unverified', () => {
    const dummyAuth: AuthUser = {
      id: 'usr_new_1',
      email: 'newbie@example.com',
      firstName: 'New',
      lastName: 'Member',
      roles: ['member'],
      permissions: ['view:member-portal'],
      tenantId: TENANT_STAREHE.tenantId,
      isEmailVerified: false,
    };

    const registerSpy = jest.spyOn(authService, 'registerMember').mockReturnValue(of(dummyAuth));

    component.form.setValue({
      firstName: 'New',
      lastName: 'Member',
      email: 'newbie@example.com',
      phone: '+254700000000',
      password: 'StrongPassword123!',
      marketingConsent: true,
      referralCode: 'WELCOME2026',
    });

    component.onSubmit();

    expect(registerSpy).toHaveBeenCalledWith(
      TENANT_STAREHE.tenantId,
      {
        firstName: 'New',
        lastName: 'Member',
        email: 'newbie@example.com',
        phone: '+254700000000',
        password: 'StrongPassword123!',
        marketingConsent: true,
        referralCode: 'WELCOME2026',
      }
    );

    expect(component.successMessage()).toContain('verification link has been sent');
  });

  it('should show error when email already exists', () => {
    jest.spyOn(authService, 'registerMember').mockReturnValue(
      throwError(() => ({
        error: { code: 'EMAIL_ALREADY_EXISTS', message: 'Email taken' },
      }))
    );

    component.form.setValue({
      firstName: 'Existing',
      lastName: 'User',
      email: 'amelia.reed@example.com',
      phone: '',
      password: 'Password1234!',
      marketingConsent: false,
      referralCode: '',
    });

    component.onSubmit();
    fixture.detectChanges();

    expect(component.errorMessage()).toContain('already exists');
  });

  it('should enforce 12-character minimum password length', () => {
    component.form.setValue({
      firstName: 'Short',
      lastName: 'Pass',
      email: 'short.pass@example.com',
      phone: '',
      password: 'TooShort11!',
      marketingConsent: false,
      referralCode: '',
    });

    expect(component.form.controls.password.invalid).toBe(true);
    expect(component.form.valid).toBe(false);
  });

  it('should trigger Google and Apple social signup', () => {
    const socialSpy = jest.spyOn(authService, 'redirectToSocialLogin').mockImplementation();
    component.onSocialSignup('google');
    component.onSocialSignup('apple');
    expect(socialSpy).toHaveBeenCalledWith(TENANT_STAREHE.tenantId, 'google', undefined);
    expect(socialSpy).toHaveBeenCalledWith(TENANT_STAREHE.tenantId, 'apple', undefined);
  });
});
