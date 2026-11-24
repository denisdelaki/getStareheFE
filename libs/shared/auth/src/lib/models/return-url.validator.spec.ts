import { validateReturnUrl } from './return-url.validator';

describe('validateReturnUrl — Open Redirect Protection', () => {
  it('allows safe relative internal application paths', () => {
    expect(validateReturnUrl('/orders')).toBe('/orders');
    expect(validateReturnUrl('/bookings/SH-123')).toBe('/bookings/SH-123');
    expect(validateReturnUrl('/profile?tab=preferences')).toBe('/profile?tab=preferences');
    expect(validateReturnUrl('/loyalty#tiers')).toBe('/loyalty#tiers');
  });

  it('rejects absolute URLs with external protocols', () => {
    expect(validateReturnUrl('https://evil.com')).toBe('/');
    expect(validateReturnUrl('http://attacker.example.org/pwn')).toBe('/');
    expect(validateReturnUrl('ftp://files.example.com')).toBe('/');
  });

  it('rejects protocol-relative URLs', () => {
    expect(validateReturnUrl('//evil.com')).toBe('/');
    expect(validateReturnUrl('///evil.com')).toBe('/');
    expect(validateReturnUrl('//google.com/path')).toBe('/');
  });

  it('rejects backslash evasion payloads', () => {
    expect(validateReturnUrl('\\evil.com')).toBe('/');
    expect(validateReturnUrl('/\\evil.com')).toBe('/');
    expect(validateReturnUrl('/path\\evil.com')).toBe('/');
    expect(validateReturnUrl('/orders%5Cevil.com')).toBe('/');
  });

  it('rejects javascript: and data: pseudo-protocols', () => {
    expect(validateReturnUrl('javascript:alert(1)')).toBe('/');
    expect(validateReturnUrl('javascript:void(0)')).toBe('/');
    expect(validateReturnUrl('data:text/html,<script>alert(1)</script>')).toBe('/');
  });

  it('rejects null bytes and control characters', () => {
    expect(validateReturnUrl('/orders\0evil')).toBe('/');
    expect(validateReturnUrl('/orders%00evil')).toBe('/');
  });

  it('handles null, undefined, empty and whitespace strings safely', () => {
    expect(validateReturnUrl(null)).toBe('/');
    expect(validateReturnUrl(undefined)).toBe('/');
    expect(validateReturnUrl('')).toBe('/');
    expect(validateReturnUrl('   ')).toBe('/');
    expect(validateReturnUrl('   ', '/overview')).toBe('/overview');
  });
});
