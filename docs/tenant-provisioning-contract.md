# Multi-Tenant Provisioning & Control Plane Contract

## 1. Overview
The Platform Admin control plane provisions, configures, and monitors all tenant organizations in the Starehe platform.

This contract formalizes:
1. **Property Types**: Accommodates both **traditional hospitality** (hotels, lodges, resorts with rooms and stays) and **food & drink only establishments** (restaurants, cafes, bistros, beach bars with 0 rooms where guests only come to eat and go).
2. **Tenant Lifecycle**: Discrete, audited lifecycle states with strict enforcement across all frontends.
3. **Subdomain Allocation & DNS**: Reserving, validating, and locking subdomain routes.
4. **Resumable Onboarding Saga**: Multi-step idempotent onboarding flow with draft persistence.

---

## 2. Property Types & Capability Archetypes

To accommodate restaurants, cafes, and bars alongside full hotels:
| Property Type Archetype | `propertyType` Key | Room Count | Core Features | Public & Member UX Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Boutique Hotel / Resort / Lodge** | `boutique_hotel`, `safari_lodge`, `resort` | Positive integer (e.g. 12, 24, 36) | Bookings, Rooms, Dining (optional), Spa/Experiences, Housekeeping | Shows room catalog, stay availability calendar, room rates, guest reservation lookup. |
| **Restaurant / Bar / Cafe (Dining-Only)** | `restaurant_bar`, `cafe_bistro`, `fine_dining` | `0` (or `null`) | Dining, Kitchen Kanban, Menu Studio, Table Orders, M-Pesa QR payments | Public site directly opens culinary menu and instant order/delivery; Member portal focuses on kitchen orders & loyalty rewards without requiring room check-in. |

---

## 3. Tenant Lifecycle States

```mermaid
stateDiagram-v2
    [*] --> Draft : Save Step 1
    Draft --> Provisioning : Submit Step 4 / Launch
    Provisioning --> Active : DNS Verified + Owner Invited
    Provisioning --> Onboarding : Needs Setup / Preview Mode
    Onboarding --> Active : Go-Live Checklist Passed
    Active --> Suspended : Admin Action (Reason Required)
    Suspended --> Active : Reactivated (Reason Required)
    Active --> PastDue : Billing Failed
    PastDue --> Active : Invoice Settled
    PastDue --> Cancelled : Offboarded
    Active --> Cancelled : Offboarded
```

- **`draft`**: Incomplete onboarding wizard draft stored in platform database.
- **`onboarding`**: Subdomain provisioned in sandbox mode, owner invite emailed, test orders/bookings permitted.
- **`active`**: Full production tenant. Public site live, member portal open, payments processing.
- **`suspended`**: Halted by platform owner. Public site and member portal return `TenantSuspendedScreen`. Admin API returns 403 `TENANT_SUSPENDED`.
- **`past_due`**: Payment failure warning banner displayed in hotel admin.
- **`cancelled`**: Offboarded tenant; data retained for regulatory audit.

---

## 4. Subdomain Reservation Rules
- Base Domain: `getstarehe.com`
- Pattern: `^[a-z0-9]([a-z0-9-]{1,61}[a-z0-9])?$` (3–63 chars, lowercase alphanumeric + hyphen, no consecutive hyphens).
- Reserved Subdomains (blocked from allocation):
  `www`, `api`, `admin`, `app`, `platform`, `mail`, `support`, `static`, `cdn`, `auth`, `billing`, `dev`, `staging`, `status`, `portal`.
- Immutability: Once a tenant transitions to `active`, the subdomain cannot be changed without an audited support migration.

---

## 5. Plans & Pricing Catalog (KES Minor Units)
1. **Starter**: KES 18,000/mo (`KES 18k/mo` compact) — Up to 15 rooms (or unlimited dining tables), Bookings, Core Menu & Orders.
2. **Growth**: KES 38,000/mo (`KES 38k/mo` compact) — Up to 30 rooms, Bookings, Kitchen Kanban, AI Concierge, CRM.
3. **Luxury**: KES 65,000/mo (`KES 65k/mo` compact) — Unlimited rooms, All Features (AI, Dining, CRM, Spa, Multi-outlet, Staff Roster).
# Managing tenant capabilities

The platform tenant directory's **Manage Features** modal and the capability matrix use the
backend capability identifiers. Updates are persisted through
`PATCH /api/v1/platform/tenants/{tenantId}/capabilities` with `capabilities`,
`expectedCapabilities`, and an audit `reason` of at least five characters. The endpoint requires
platform `tenants:write` permission and rejects stale edits rather than overwriting them.

The backend validates the tenant's existing fulfillment rules: for example, dining-only venues
must retain dining and cannot enable lodging; room service requires lodging and dining; table
reservations and QR ordering require dine-in. Existing fulfillment is not changed automatically.
Inventory is not currently a backend capability, so it is not shown as a capability toggle.
