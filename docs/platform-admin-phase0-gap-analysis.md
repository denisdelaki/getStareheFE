# Phase 0: Platform Admin Audit, Gap Analysis & Architectural Blueprint

## 1. Executive Summary & Core Differences
The **Platform Admin** (`apps/platform-admin`) is the platform control plane operated exclusively by the platform owner's staff (super admin, billing, support) to oversee and manage all tenant hotels.

Unlike the other three applications (`public-site`, `member-portal`, and `hotel-admin`), which are strictly isolated to a single tenant:
- **Tenant Scope**: Cross-tenant control plane. It views and mutates all tenants via explicit tenant path parameters (e.g., `/platform/tenants/{tenantId}/...`).
- **Identity & Audience**: Authenticates against the platform identity pool (`aud: "platform"`), completely distinct from hotel staff or member credentials.
- **Blast Radius & Security**: Highest in the ecosystem. Enforces strict RBAC (`platform_owner`, `platform_billing`, `platform_support`), mandatory MFA, idle timeout, audit trail with required reasons, step-up re-authentication for destructive actions, and data minimization (no guest PII rendered on platform screens).

---

## 2. Repository Audit & Gap Analysis

| Layer / Area | Current Monorepo State | Target Platform Admin State | Gap & Required Actions |
| :--- | :--- | :--- | :--- |
| **`apps/platform-admin`** | Minimal boilerplate with placeholder nav, minimal layout, and bare routes. Port defaults to 4200. | Full platform shell with fixed platform brand tokens, collapsible sidebar, breadcrumbs, topbar, and 6 core routes. | Pin port to `4203`. Wire dedicated `platformAuthGuard` & `platformRoleGuard`. Implement `PlatformLayout` and `PlatformNavigation`. |
| **`libs/platform-admin/*`** | Skeletons exist for `data-access`, `feature-analytics`, `feature-billing`, `feature-plans`, `feature-subscriptions`, `feature-system-settings`, `feature-tenants`, `ui`. All emit `<p>works!</p>`. | Production feature implementations with Angular 22 signals, typed reactive forms, CDK menus, and dialogs. | Scaffold 3 missing feature libs: `feature-onboarding`, `feature-feature-controls`, `feature-support`. Implement real presentation and logic across all libs. |
| **`libs/shared/auth`** | Provides tenant-bound `authGuard`, `roleGuard`, and `tenantMatchGuard` for member/staff sessions. | Dedicated platform auth guards (`platformAuthGuard`, `platformRoleGuard`), platform permission matrix, step-up auth service, and session reset. | Add platform identity model (`PlatformUser`, roles `platform_owner`, `platform_billing`, `platform_support`), permission checking, and step-up modal hooks. |
| **`libs/shared/tenant`** | Resolves single tenant from subdomain/host; contains registered seed tenants `tenant-starehe` and `tenant-mara`. | Platform manages tenant lifecycles (`draft`, `provisioning`, `onboarding`, `active`, `suspended`, `past_due`, `cancelled`). | Extend `TenantStatus` union and provisioning contracts. Add cache invalidation triggers. |
| **`libs/shared/types`** | Contains hotel admin and member domain models. | Platform domain models: `PlatformTenantRecord`, `TenantLifecycleStatus`, `PlatformKpiOverview`, `PlatformPlan`, `OnboardingDraft`, `SupportConversationRecord`, `PlatformAuditRecord`. | Define all platform types and contracts with branded `TenantId`. |
| **`tools/openapi`** | Contains `tenant-admin-spec.yaml`. | Add `platform-admin-spec.yaml` defining `/platform/**` endpoints. | Author OpenAPI 3.1 specification for platform tenants, onboarding saga, plans, feature overrides, and audit logs. |
| **`tools/mock-api`** | Seeds `tenant-starehe` and `tenant-mara` for hotel and member apps. | Add platform control-plane store with 24 hotels across 4 countries, MRR calculation, onboarding draft saga, and tenant suspension toggling. | Implement platform mock endpoints simulating asynchronous tenant provisioning and cross-tenant mutations. |
| **`eslint.config.js`** | `scope:platform-admin` configured to depend on `scope:platform-admin` and `scope:shared`. | Ensure newly scaffolded libs (`feature-onboarding`, `feature-feature-controls`, `feature-support`) are tagged with `scope:platform-admin`. | Maintain strict boundary: zero dependencies on `scope:hotel-admin` or `scope:member`. |

---

## 3. Figma Frame Inventory & Route Mapping

### Frame 1: `Platform · Tenants`
- **Route**: `/` (Tenants Overview)
- **Visual Reference**: Figma Frame "Platform · Tenants"
- **Page Header**:
  - H1: `A world of hospitality, in one place.`
  - Subtitle: `Platform workspace · Super admin · 24 hotels across 4 countries`
- **KPI Metrics (4 Cards)**:
  1. `ACTIVE TENANTS`: `24` ("3 onboarding this week")
  2. `MONTHLY RECURRING`: `KES 1.26M` ("↑ 18.6% vs October")
  3. `MONTHLY BOOKINGS`: `8,420` ("Across all properties")
  4. `PLATFORM UPTIME`: `99.98%` ("Last 30 days")
- **Primary Action**:
  - `[ + Onboard a hotel ]` → navigates to `/onboarding/new`
- **Tenants Data Table**:
  - Headers: `HOTEL`, `PLAN / BILLING`, `USAGE`, `FEATURES`, `STATUS`, `ACTIONS (•••)`
  - Sample Rows:
    1. **Starehe House** | `Luxury · KES 65k/mo` | `36 rooms · 428 bookings` | `AI · Dining · CRM` | `Active` (green) `•••`
    2. **Bahari Coast** | `Growth · KES 38k/mo` | `24 rooms · 286 bookings` | `AI · Dining` | `Active` (green) `•••`
    3. **Savanna Lodge** | `Luxury · KES 65k/mo` | `18 rooms · 194 bookings` | `AI · CRM` | `Active` (green) `•••`
    4. **Acacia House** | `Starter · KES 18k/mo` | `12 rooms · 96 bookings` | `Bookings` | `Onboarding` (neutral) `•••`
  - Row Action Menu (`•••` via CDK Menu):
    - *View tenant details*
    - *Edit property details*
    - *Change plan* (requires `plans:write`, step-up auth, reason)
    - *Manage features* (requires `features:write`, step-up auth, reason)
    - *Resend owner invite* (onboarding status only)
    - *Open support session* (requires `support:impersonate`, time-boxed, reason)
    - *Suspend / Reactivate* (requires `tenants:suspend`, step-up auth, reason, confirms customer impact)
- **Support Inbox Summary Card**:
  - H2: `Support inbox`
  - Content: `3 open conversations / Starehe House · Domain setup / Bahari Coast · Billing question`
  - Action: Link to `/support`

---

### Frame 2: `Platform · Onboard hotel` (Step 1 of 4: Property details)
- **Route**: `/onboarding/new` or `/onboarding/:draftId/step-1`
- **Visual Reference**: Figma Frame "Platform · Onboard hotel"
- **Page Header**:
  - H1: `Welcome a new kind of escape.`
  - Subtitle: `Hotel onboarding · Step 1 of 4: Property details`
- **4-Segment Stepper**:
  - Segment 1: `1 Property` (**Active** — solid ink black line)
  - Segment 2: `2 Brand` (Pending — light border line)
  - Segment 3: `3 Plan & features` (Pending — light border line)
  - Segment 4: `4 Go live` (Pending — light border line)
- **Form Fields (Step 1: Property Details)**:
  - `Hotel name`: text input (Sample: "Acacia House")
  - `Property type`: select dropdown (Sample: "Boutique hotel")
  - `Country`: select dropdown (Sample: "Kenya" — drives currency KES, East Africa timezone, VAT defaults)
  - `Number of rooms`: number input (Sample: "12")
  - `Owner email`: email input (Sample: "hello@acaciahouse.com" — single-use invite destination)
  - `Subdomain`: input with fixed `.getstarehe.com` suffix and live async validation (Sample: "acacia.getstarehe.com")
- **Informational Pricing Line**:
  - `Starter KES 18,000/mo · Growth KES 38,000/mo · Luxury KES 65,000/mo` (full money format)
- **Action Buttons**:
  - Secondary: `[ Save onboarding ]` (saves resumable draft and returns to `/onboarding`)
  - Primary: `[ Continue to brand → ]` (validates step 1, saves draft, routes to step 2)

---

### Proposed Steps 2–4 (Not in Figma, Marked as Proposals):
1. **Step 2: Brand** (`/onboarding/:draftId/step-2`):
   - Mirror hotel-admin brand studio: Property name, Wordmark, Primary Color (`#1C1C1E`), Accent Color (`#B89B5E`), Headline font (`Newsreader`), Body font (`Plus Jakarta Sans`), Logo & Hero image upload, Theme appearance (`Light`/`Dark`/`System`).
2. **Step 3: Plan & Features** (`/onboarding/:draftId/step-3`):
   - Tier selection cards: `Starter` (KES 18,000/mo), `Growth` (KES 38,000/mo), `Luxury` (KES 65,000/mo).
   - Feature toggles constrained by plan: `Bookings` (core, locked), `Dining`, `CRM`, `AI Concierge`, `Loyalty & Rewards`.
3. **Step 4: Go Live** (`/onboarding/:draftId/step-4`):
   - Interactive readiness checklist:
     - [x] Subdomain allocated (`acacia.getstarehe.com`)
     - [x] Owner invitation ready (`hello@acaciahouse.com`)
     - [x] Plan & features assigned (`Starter`, KES 18k/mo)
     - [ ] Payment processor credentials configured
   - Primary Action: `[ Complete onboarding & Launch ]` triggering the idempotent provisioning saga.

---

## 4. Known Design Inconsistencies & Conflict Analysis

1. **Hotel-Admin Chrome Artifact in Platform Frames**:
   - *Observation*: Both Figma frames depict the hotel-admin property switcher (`STAREHE HOUSE / Diani, Kenya •`), breadcrumb (`WORKSPACE / STAREHE HOUSE`), and `[ View hotel website ↗ ]` in the top header.
   - *Conflict*: In a multi-tenant platform control plane managing 24 hotels across 4 countries, the user is not inside any single hotel workspace. Hardcoding Starehe House breaks the control plane paradigm.
   - *Proposed Solution*: Remove the hotel property card from the sidebar; display breadcrumb `PLATFORM / TENANTS` (or `PLATFORM / ONBOARDING`); and show `[ View hotel website ↗ ]` contextually within tenant rows or tenant details.
2. **"Grace Mwangi" Dual Account**:
   - *Observation*: "Grace Mwangi" appears in the platform sidebar footer as `PLATFORM OWNER` and in hotel-admin as `PROPERTY MANAGER`.
   - *Solution*: Treat them as two isolated accounts with distinct credentials and audiences (`aud: "platform"` vs `aud: "tenant-starehe"`). A platform token cannot access hotel APIs, and vice versa.
3. **Active Tenants vs. Total Hotels**:
   - *Observation*: KPI says `ACTIVE TENANTS: 24`, subtitle says `24 hotels across 4 countries`, while the table shows `Acacia House` as `Onboarding`.
   - *Solution*: Clearly distinguish `Total Hotels: 24` vs `Active: 23, Onboarding: 1` in the API and mock database, while reproducing the exact visual text from the Figma frame.
4. **Onboarding Tenant Bookings**:
   - *Observation*: Acacia House is in `Onboarding` status but shows `96 bookings`.
   - *Solution*: In mock data, provide 96 test/sandbox reservations for Acacia House representing pre-launch staging bookings or migration import.

---

## 5. Security & Permission Matrix

| Role | Permissions | Accessible Routes | Destructive / Step-Up Actions |
| :--- | :--- | :--- | :--- |
| **`platform_owner`** | `tenants:*`, `plans:*`, `billing:*`, `features:*`, `usage:*`, `support:*`, `audit:*` | All (`/`, `/onboarding/**`, `/plans`, `/billing`, `/analytics`, `/feature-controls`, `/support`, `/settings`) | Full step-up authorization with required reason logging. |
| **`platform_billing`** | `tenants:read`, `plans:read`, `plans:write`, `billing:*`, `usage:read`, `audit:read` | `/`, `/plans`, `/billing`, `/analytics` | Plan price changes, dunning overrides, refund processing. |
| **`platform_support`** | `tenants:read`, `support:*`, `usage:read`, `support:impersonate` (time-boxed) | `/`, `/support`, `/analytics` | Time-boxed tenant impersonation with audit reason and banner. |

---

## 6. Implementation Plan & Phase Progression

```mermaid
flowchart TD
    P0["Phase 0: Audit, Gap Analysis & Spec Approval (Active)"] --> P1["Step 1: Platform Security Foundation (Auth, Guards, Interceptors)"]
    P1 --> P2["Step 2: Tenant Provisioning Contract & Mock API Extension"]
    P2 --> P3["Step 3: Platform App Shell (Sidebar, Fixed Tokens, Layout)"]
    P3 --> P4["Step 4: Shared UI Primitives & Stepper"]
    P4 --> P5["Step 5: Tenants Overview Page & Data Table"]
    P5 --> P6["Step 6: Tenant Action Dialogs (Suspend, Plan, Features)"]
    P6 --> P7["Step 7: Onboarding Wizard (Step 1 + Steps 2-4 Proposals)"]
    P7 --> P8["Step 8: Plans, Billing & Subscriptions"]
    P8 --> P9["Step 9: Usage Metrics & Aggregates"]
    P9 --> P10["Step 10: Feature Matrix Controls"]
    P10 --> P11["Step 11: Support Inbox & Impersonation Session"]
    P11 --> P12["Step 12: Cross-App Integration Verification (Platform -> Hotel Apps)"]
```
