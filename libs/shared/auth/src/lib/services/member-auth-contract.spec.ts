import { mockBackend } from '@org/mock-api';
import type { TenantId } from '@org/shared-tenant';

describe('Member Auth Contract & Mock Backend', () => {
  const starehe = 'tenant-starehe' as TenantId;
  const mara = 'tenant-mara' as TenantId;
  const grill = 'tenant-swahili-grill' as TenantId;

  beforeEach(() => {
    mockBackend.reset();
  });

  describe('Multi-Tenant Credential Isolation', () => {
    it('authenticates valid credentials within tenant-starehe', () => {
      const session = mockBackend.memberLogin(starehe, {
        identifier: 'amelia.reed@example.com',
        password: 'Pass123!',
      });

      expect(session.user.id).toBe('mbr_starehe_amelia');
      expect(session.user.tenantId).toBe(starehe);
      expect(session.user.tier).toBe('Gold member');
      expect(session.accessToken).toContain('jwt_member_tenant-starehe');
    });

    it('rejects tenant-starehe credentials when submitted against tenant-mara', () => {
      // amelia.reed@example.com has password Pass123! on Starehe, but MaraSafari99! on Mara
      expect(() => {
        mockBackend.memberLogin(mara, {
          identifier: 'amelia.reed@example.com',
          password: 'Pass123!',
        });
      }).toThrow('INVALID_CREDENTIALS');
    });

    it('authenticates tenant-mara with its distinct tenant-scoped password', () => {
      const session = mockBackend.memberLogin(mara, {
        identifier: 'amelia.reed@example.com',
        password: 'MaraSafari99!',
      });

      expect(session.user.id).toBe('mbr_mara_amelia');
      expect(session.user.tenantId).toBe(mara);
      expect(session.user.tier).toBe('Club Member');
      expect(session.accessToken).toContain('jwt_member_tenant-mara');
    });

    it('authenticates with normalized Kenyan mobile number', () => {
      const session = mockBackend.memberLogin(starehe, {
        identifier: '0700 123 456',
        password: 'Pass123!',
      });

      expect(session.user.id).toBe('mbr_starehe_amelia');
      expect(session.user.phone).toBe('+254700123456');
    });
  });

  describe('Non-Leaky Security & Rate Limiting', () => {
    it('returns identical error message for unknown user and wrong password', () => {
      let unknownErr = '';
      let wrongPassErr = '';

      try {
        mockBackend.memberLogin(starehe, {
          identifier: 'nonexistent@example.com',
          password: 'WrongPassword!',
        });
      } catch (err: any) {
        unknownErr = err.message;
      }

      try {
        mockBackend.memberLogin(starehe, {
          identifier: 'amelia.reed@example.com',
          password: 'WrongPassword!',
        });
      } catch (err: any) {
        wrongPassErr = err.message;
      }

      expect(unknownErr).toContain("INVALID_CREDENTIALS: We couldn't sign you in with those details.");
      expect(wrongPassErr).toContain("INVALID_CREDENTIALS: We couldn't sign you in with those details.");
      expect(unknownErr).toEqual(wrongPassErr);
    });

    it('locks account after 5 consecutive failed attempts with RATE_LIMITED error', () => {
      for (let i = 0; i < 5; i++) {
        expect(() => {
          mockBackend.memberLogin(starehe, {
            identifier: 'brute.force@example.com',
            password: 'Bad!',
          });
        }).toThrow('INVALID_CREDENTIALS');
      }

      // 6th attempt should be blocked by rate limiter
      expect(() => {
        mockBackend.memberLogin(starehe, {
          identifier: 'brute.force@example.com',
          password: 'Bad!',
        });
      }).toThrow('RATE_LIMITED');
    });

    it('forgot-password returns the same generic message without leaking account existence', () => {
      const resReal = mockBackend.memberForgotPassword(starehe, { identifier: 'amelia.reed@example.com' });
      const resFake = mockBackend.memberForgotPassword(starehe, { identifier: 'nobody@example.com' });

      expect(resReal.success).toBe(true);
      expect(resFake.success).toBe(true);
      expect(resReal.message).toBe("If an account exists, instructions have been sent.");
      expect(resFake.message).toBe("If an account exists, instructions have been sent.");
    });
  });

  describe('Special Flow Handlers', () => {
    it('enforces EMAIL_NOT_VERIFIED when user has not confirmed email', () => {
      expect(() => {
        mockBackend.memberLogin(starehe, {
          identifier: 'unverified@example.com',
          password: 'Pass123!',
        });
      }).toThrow('EMAIL_NOT_VERIFIED');
    });

    it('enforces MFA_REQUIRED when 2FA is enabled', () => {
      try {
        mockBackend.memberLogin(starehe, {
          identifier: 'mfa.user@example.com',
          password: 'Pass123!',
        });
        fail('Should throw MFA_REQUIRED');
      } catch (err: any) {
        expect(err.code).toBe('MFA_REQUIRED');
        expect(err.mfaToken).toBeDefined();
      }
    });

    it('completes MFA step-up with code 123456', () => {
      const session = mockBackend.memberMfaVerify(starehe, {
        mfaToken: 'mfa_mbr_starehe_mfa',
        code: '123456',
      });
      expect(session.user.email).toBe('mfa.user@example.com');
      expect(session.accessToken).toBeDefined();
    });

    it('supports registration on dining-only tenant (tenant-swahili-grill)', () => {
      const session = mockBackend.memberRegister(grill, {
        firstName: 'Sarah',
        lastName: 'Njeri',
        email: 'sarah.njeri@example.com',
        phone: '0712 345 678',
        password: 'Pass123456789!',
        marketingConsent: true,
      });

      expect(session.user.displayName).toBe('Sarah Njeri');
      expect(session.user.tenantId).toBe(grill);
      expect(session.user.pointsBalance).toBe(500);
    });

    it('handles social login flow with signed state and grant code exchange', () => {
      const { authUrl, state } = mockBackend.startSocialAuth(starehe, 'google', '/bookings', 'starehe.getstarehe.com');
      expect(authUrl).toContain('https://auth.getstarehe.com/auth/providers/google/start');

      const { grantCode } = mockBackend.handleSocialCallback('auth_code_123', state);
      expect(grantCode).toBeDefined();

      const session = mockBackend.exchangeSocialGrant(starehe, grantCode);
      expect(session.user.email).toBe('amelia.reed@example.com');
      expect(session.user.tenantId).toBe(starehe);
    });

    it('rejects tampered social state', () => {
      expect(() => {
        mockBackend.handleSocialCallback('code', 'invalid_base64_json');
      }).toThrow('PROVIDER_ERROR');
    });
  });
});
