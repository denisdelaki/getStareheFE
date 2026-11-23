# Tenant Isolation & Data-Flow Contract

## 1. Executive Summary & Non-Negotiable Tenant Rules
GetStarehe is a multi-tenant hospitality platform where each hotel is an isolated tenant identified by a unique `tenantId`. Tenant isolation is enforced strictly at the API and backend service layers. Client applications must never be trusted to filter or restrict tenant data.

### Non-Negotiable Tenant Rules
1. **R1 (Data Isolation)**: Every booking, order, and payment made by a customer on a tenant's public website or member portal belongs exclusively to that tenant's `tenantId` and must appear only in that tenant's admin dashboard.
2. **R2 (Publishing Isolation)**: Services, room types, menu items, or brand settings published by a tenant's admin are visible only on that tenant's public site and member portal. Draft, archived, or hidden records are never exposed to guest-facing touchpoints.
3. **R3 (Staff Isolation)**: Staff members and admin tokens belong to a single tenant and can only ever read and mutate records belonging to their assigned tenant.

---

## 2. Tenant Resolution Contract

### Admin Dashboard (Staff & Operations)
* **Authoritative Derivation**: The backend MUST extract and verify the `tenantId` from the signed, verified JWT authentication token claims:
  ```json
  {
    "sub": "user_grace_mwangi_01",
    "tenantId": "tenant-starehe",
    "role": "manager",
    "permissions": ["*"],
    "exp": 1795392000
  }
  ```
* **Client Request**: Any `tenantId` supplied in the request body, path parameter, or query string is ignored or validated for exact equality with the verified token claim.
* **`X-Tenant-Id` Header**: Treated solely as an optional routing/logging hint. It is never used for authorization or filtering.

### Public Site & Member Portal (Guests & Members)
* **Authoritative Derivation**: The backend derives the `tenantId` from the verified HTTP `Host` header (mapped against the `TenantConfig` custom domain or subdomain registry).
* **Development Override**: In non-production environments only, a `?tenant=<tenantSlug>` query parameter may be accepted if verified against development configurations.

---

## 3. Query Filtering & Cross-Tenant Security

### Mandatory Tenant Filters
* Every database query on multi-tenant tables (`bookings`, `rooms`, `orders`, `menu_items`, `services`, `payments`, `guests`, `inventory`, `staff`) MUST include:
  ```sql
  WHERE tenant_id = :derivedTenantId
  ```
* All database indexes on multi-tenant tables must use composite primary keys or compound indexes with `tenant_id` as the leading column: `(tenant_id, id)`.

### Cross-Tenant 404 Responses (Zero Enumeration)
* If an authenticated user of `tenant-starehe` issues a request targeting a resource ID belonging to `tenant-mara` (e.g. `GET /api/v1/bookings/BK-MARA-99`):
  * The backend MUST return **`404 Not Found`** (not `403 Forbidden`).
  * Rationale: Returning `403 Forbidden` reveals that the resource exists in another tenant's database, creating an information disclosure vulnerability. Returning `404 Not Found` completely hides cross-tenant resources.

---

## 4. Realtime Isolation (SSE & WebSocket)
* Realtime connection handshakes require token verification.
* The server automatically subscribes the client to tenant-isolated channels based on the verified token:
  * Admin Channel: `tenant:{derivedTenantId}:admin`
  * Kitchen Channel: `tenant:{derivedTenantId}:kitchen`
  * Member Channel: `tenant:{derivedTenantId}:member:{userId}`
* Realtime events carry:
  ```json
  {
    "eventId": "evt_1048_ready",
    "tenantId": "tenant-starehe",
    "type": "order.status_changed",
    "timestamp": "2026-11-13T14:32:00Z",
    "payload": {
      "orderId": "SH-1048",
      "status": "ready"
    }
  }
  ```
* No broadcast or cross-tenant message leakage is permitted.

---

## 5. Public & Member Visibility Gating
Guest-facing APIs (`/api/v1/public/*` and `/api/v1/member/*`) enforce server-side visibility rules:
```sql
WHERE tenant_id = :hostTenantId
  AND status = 'published'
  AND visibility = 'visible'
```
* Draft services, inactive menu items, or unpublished room types are filtered out before reaching any serialization layer.
* Unpublishing a service immediately marks it `status='draft'` or `visibility='hidden'`, removing it from both public discovery and the AI concierge vector index.

---

## 6. Media & Storage Isolation
* File uploads (photos, menus, receipts, reports) use signed URLs constrained to tenant-scoped storage paths:
  `gs://getstarehe-assets/{tenantId}/{category}/{fileName}`
* The client cannot overwrite, read, or list objects outside its `{tenantId}` prefix.

---

## 7. Edge & SSR Cache Invalidation
* Public site cache keys incorporate the tenant host:
  `Cache-Key: ${Host}:${RequestURI}`
* When an admin mutates brand settings, publishes a service, or updates room inventory:
  * The server invalidates cache tags matching `tenant:${derivedTenantId}` only.
  * Other tenants' edge caches remain intact.

---

## 8. Audit Logging Contract
Every mutating admin operation writes an immutable audit record:
```json
{
  "id": "aud_89327",
  "tenantId": "tenant-starehe",
  "actorId": "user_grace_mwangi",
  "actorRole": "manager",
  "action": "payment.refund_approved",
  "resourceType": "transaction",
  "resourceId": "TX-20478",
  "reason": "Guest emergency departure before check-in",
  "timestamp": "2026-11-13T12:45:00Z",
  "ipAddress": "197.232.88.14"
}
```
Reason is mandatory for critical financial mutations (refund approvals, manual transaction adjustments, and booking cancellations).
