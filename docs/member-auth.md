# Multi-Tenant Member Authentication & Session Specification

**Domain**: Member Portal & Public Site Auth Architecture  
**Monorepo**: getStarehe (Angular 22, Nx 24)  
**Security Classification**: High — Multi-Tenant Isolation & PII Protection

---

## 1. Architectural Overview & Tenant Isolation

Every member account in getStarehe belongs strictly to **one tenant** (`tenantId`).
- **Tenant Context**: Resolved from the incoming request `Host` header via `TenantResolutionService` before any view or endpoint executes.
- **Routing Hint vs Authority**: The client attaches `X-Tenant-Id` solely as an HTTP routing hint. Upstream auth services and the backend BFF strictly derive the authoritative tenant from the host domain and the cryptographically signed JWT / session cookie claims.
- **Cross-Tenant Credential Isolation**: The exact same email or phone number (e.g. `amelia.reed@example.com`) can exist as completely independent accounts in different tenants (e.g. `tenant-starehe` vs `tenant-mara`). Credentials, passwords, loyalty tiers, bookings, and preferences never collide or leak across tenants. Submitting credentials for Tenant A against Tenant B's host yields a generic `INVALID_CREDENTIALS` error.

---

## 2. Session Model & Token Storage

To prevent XSS token exfiltration, sessions adhere to the following storage rules:
1. **Refresh Token / Session ID**: Stored in **`httpOnly`, `Secure`, `SameSite=Lax` cookies** issued by the tenant host auth BFF (`Path=/api/auth`). JavaScript code has zero direct read access to refresh tokens.
2. **Access Token (JWT)**: Ephemeral, short-lived (15 minutes), maintained exclusively in Angular memory signals within `AuthService`. Never written to `localStorage` or `sessionStorage`.
3. **CSRF Protection**: State-changing endpoints (`POST`, `PUT`, `DELETE`) require a double-submit CSRF header: `X-CSRF-Token`, matching the client-readable `starehe_csrf` cookie.
4. **Multi-Tab Logout Synchronization**: Tabs join a tenant-namespaced `BroadcastChannel('getstarehe_auth_channel')`. When `logout()` or session expiration occurs in one tab, a broadcast `{ type: 'LOGOUT', tenantId, timestamp }` triggers `SessionResetService.resetAll()` and navigation to `/login` across all open tabs of that tenant.
5. **Idle and Absolute Timeouts**:
   - Idle timeout: 15 minutes of inactivity triggers silent refresh or calm re-auth prompt.
   - Absolute session lifetime: 24 hours from initial login, forcing renewal.

---

## 3. Non-Leaky Security Design

- **Generic Authentication Failure**: The system returns identical HTTP 401 response payloads (`error: "INVALID_CREDENTIALS"`, message: `"We couldn't sign you in with those details."`) and timing for:
  - Non-existent user
  - Incorrect password
  - Cross-tenant login attempt
  - Inactive account
- **Forgot Password**: Submitting an identifier to `POST /auth/forgot-password` unconditionally returns:
  `{ "success": true, "message": "If an account exists, instructions have been sent." }` regardless of whether the account exists in that tenant.
- **Rate Limiting & Lockout**: After 5 consecutive failed attempts on an IP/identifier tuple, the endpoint responds with HTTP 429 `RATE_LIMITED` and `retryAfterSeconds` without disclosing account status.

---

## 4. Multi-Tenant Social Login Broker (`auth.getstarehe.com`)

Because Google and Apple require pre-registered Redirect URIs, tenant custom domains and subdomains cannot be registered individually.
1. The client initiates social auth via `/auth/providers/{google|apple}/start?returnUrl=...`.
2. The server signs an HMAC `state` token carrying `tenantId`, `originHost`, `returnUrl`, `nonce`, and expiration.
3. The user authenticates at Google/Apple with `redirect_uri=https://auth.getstarehe.com/auth/callback/{provider}`.
4. The central broker verifies the `state` signature, exchanges the authorization code with the provider, and identifies/creates the member scoped strictly to `tenantId`.
5. The broker issues a single-use grant code and redirects back to `https://{originHost}/auth/callback?code={grantCode}`.
6. The tenant application exchanges `grantCode` for the httpOnly session cookie.

---

## 5. Error Codes Catalog

| Error Code | HTTP Status | Description | User Message |
| :--- | :---: | :--- | :--- |
| `INVALID_CREDENTIALS` | 401 | Invalid identifier, password, or tenant mismatch | "We couldn't sign you in with those details." |
| `RATE_LIMITED` | 429 | Exceeded consecutive failure threshold | "Too many attempts. Please try again in N minutes." |
| `EMAIL_NOT_VERIFIED` | 403 | Account requires email verification | "Please verify your email address to continue." |
| `MFA_REQUIRED` | 403 | Two-factor verification code required | Prompts MFA step-up dialog |
| `TENANT_MISMATCH` | 403 | Session token tenantId differs from active host | "Your session belongs to another property. Please sign in." |
| `TENANT_SUSPENDED` | 403 | The tenant property is inactive | "This property portal is currently unavailable." |
| `ACCOUNTS_DISABLED` | 403 | Tenant has loyalty and member accounts disabled | Redirects to public site |
| `PROVIDER_ERROR` | 400 | Social provider denied, cancelled, or expired | "Unable to sign in with provider. Please try again." |

---

## 6. PWA / Service Worker Non-Caching Rule

In `apps/member-portal/ngsw-config.json`, all endpoints matching `/api/auth/*` and authenticated tenant data (`/api/member/*`) are explicitly excluded from SW caching to eliminate offline credential caching and stale session vulnerabilities.
