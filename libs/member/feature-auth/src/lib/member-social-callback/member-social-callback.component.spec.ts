import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { MemberSocialCallbackComponent } from './member-social-callback.component';
import { AuthService, AuthUser } from '@org/shared-auth';
import { TENANT_STAREHE, TenantConfigService } from '@org/shared-tenant';

describe('MemberSocialCallbackComponent', () => {
  let component: MemberSocialCallbackComponent;
  let fixture: ComponentFixture<MemberSocialCallbackComponent>;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberSocialCallbackComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: (key: string) => {
                  if (key === 'grantCode') return 'mock_grant_123';
                  if (key === 'returnUrl') return '/loyalty';
                  return null;
                },
              },
            },
          },
        },
      ],
    }).compileComponents();

    const tenantConfigService = TestBed.inject(TenantConfigService);
    tenantConfigService.setTenant(TENANT_STAREHE);

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(MemberSocialCallbackComponent);
    component = fixture.componentInstance;
  });

  it('should exchange grant and navigate to returnUrl', () => {
    const dummyAuth: AuthUser = {
      id: 'usr_social_1',
      email: 'social@example.com',
      firstName: 'Social',
      lastName: 'User',
      roles: ['member'],
      permissions: ['view:member-portal'],
      tenantId: TENANT_STAREHE.tenantId,
      isEmailVerified: true,
    };

    const exchangeSpy = jest
      .spyOn(authService, 'exchangeSocialGrant')
      .mockReturnValue(of(dummyAuth));
    const navSpy = jest.spyOn(router, 'navigateByUrl').mockImplementation();

    fixture.detectChanges();

    expect(exchangeSpy).toHaveBeenCalledWith(TENANT_STAREHE.tenantId, 'mock_grant_123');
    expect(navSpy).toHaveBeenCalledWith('/loyalty');
    expect(component.loading()).toBe(false);
  });
});
