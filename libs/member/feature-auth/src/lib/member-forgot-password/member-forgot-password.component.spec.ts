import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { MemberForgotPasswordComponent } from './member-forgot-password.component';
import { AuthService } from '@org/shared-auth';
import { TENANT_STAREHE, TenantConfigService } from '@org/shared-tenant';

describe('MemberForgotPasswordComponent', () => {
  let component: MemberForgotPasswordComponent;
  let fixture: ComponentFixture<MemberForgotPasswordComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberForgotPasswordComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    const tenantConfigService = TestBed.inject(TenantConfigService);
    tenantConfigService.setTenant(TENANT_STAREHE);

    authService = TestBed.inject(AuthService);

    fixture = TestBed.createComponent(MemberForgotPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should submit forgot password and show confirmation message', () => {
    const forgotSpy = jest.spyOn(authService, 'forgotPassword').mockReturnValue(of({ success: true, message: 'Dispatched' }));

    component.form.setValue({ identifier: 'amelia.reed@example.com' });
    component.onSubmit();

    expect(forgotSpy).toHaveBeenCalledWith(TENANT_STAREHE.tenantId, 'amelia.reed@example.com');
    expect(component.submitted()).toBe(true);
  });
});
