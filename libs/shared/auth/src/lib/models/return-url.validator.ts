/**
 * Strict Open-Redirect Protection
 * Validates that returnUrl is a safe, relative, same-origin app-internal path.
 * Rejects:
 * - absolute URLs (e.g., https://evil.com, http://evil.com)
 * - protocol-relative URLs (//evil.com, ///evil.com)
 * - backslash payloads (\evil.com, %5C)
 * - javascript: or data: schemes
 * - control characters, null bytes, and encoded variants (%2F%2F)
 */
export function validateReturnUrl(
  returnUrl: string | null | undefined,
  defaultPath = '/'
): string {
  if (!returnUrl || typeof returnUrl !== 'string') {
    return defaultPath;
  }

  const trimmed = returnUrl.trim();
  if (!trimmed) {
    return defaultPath;
  }

  // Reject malformed encodings
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return defaultPath;
  }

  // Must begin with a single forward slash, and NOT double slash or backslash
  if (!decoded.startsWith('/') || decoded.startsWith('//') || decoded.startsWith('/\\')) {
    return defaultPath;
  }

  // Reject any backslashes
  if (decoded.includes('\\')) {
    return defaultPath;
  }

  // Reject explicit URI schemes (e.g. javascript:, data:, http:, https:)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(decoded)) {
    return defaultPath;
  }

  // Reject control characters or null bytes
  if (/[\x00-\x1F\x7F]/.test(decoded)) {
    return defaultPath;
  }

  // Valid internal relative path
  return trimmed;
}
