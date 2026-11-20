# GetStarehe Frontend Monorepo

Nx + Angular monorepo for a multi-tenant hospitality platform with four independently deployable frontend applications.

## 1. Architecture Overview

- **Workspace type:** Nx integrated monorepo
- **Frontend:** Angular standalone components
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS + centralized CSS variable design tokens
- **State:** Angular Signals by default; RxJS for async/event streams
- **API strategy:** generated TypeScript client from DRF OpenAPI schema
- **Testing:** Jest (unit/integration), Playwright (e2e)

## 2. Applications and Responsibilities

- `public-site`: public hotel discovery, search, comparison, booking, checkout, chatbot entry
- `member-portal`: authenticated customer dashboard, profile, bookings, orders, loyalty
- `admin-dashboard`: hotel operations (staff, rooms, reservations, inventory, reports, settings)
- `platform-admin`: SaaS tenant/subscription/billing/system administration

All apps are standalone Angular projects with independent build/serve targets.

## 3. Library Organization

### Shared

- `libs/shared/ui/*`: reusable design-system primitives (button/input/select/modal/drawer/toast/table/skeleton/icon)
- `libs/shared/api-client`: generated OpenAPI client integration surface
- `libs/shared/auth`: auth service, guards, interceptor, auth models
- `libs/shared/tenant`: tenant resolution/config/theme infrastructure
- `libs/shared/{i18n,config,util,types}`: cross-cutting utilities and shared contracts

### Domains

- `catalog`: browse/details/search/compare + data-access/ui/util
- `booking`: wizard/details/confirmation + data-access/ui/util
- `dining`: menu/cart/orders/tracking + data-access/ui/util
- `payments`: checkout/status + data-access + integrations (`mpesa`, `stripe`) + ui/util
- `chatbot`: widget + data-access + ui + models
- `member`: member-facing features + data-access + ui
- `hotel-admin`: hotel operations features + data-access + ui
- `platform-admin`: platform operations features + data-access + ui

## 4. Naming Conventions

- **Project names:** kebab-case and domain-prefixed (e.g. `catalog-feature-browse`)
- **Scope tags:** `scope:shared|catalog|booking|dining|payments|chatbot|member|hotel-admin|platform-admin`
- **Type tags:** `type:app|feature|data-access|ui|util|api-client|auth|tenant`
- **Imports:** public entry points only (`@org/<project-name>`)

## 5. Dependency Boundaries

Configured via `@nx/enforce-module-boundaries` in `eslint.config.js`:

1. Shared scope depends only on shared scope.
2. Domain scopes depend only on themselves + shared.
3. Feature libs depend on feature/data-access/ui/util/auth/tenant/api-client tags.
4. Data-access libs depend on data-access/util/auth/tenant/api-client tags.
5. UI libs depend only on ui/util tags.
6. Util libs depend only on util.
7. Apps compose libraries through public APIs.

This enforces separation between `hotel-admin` and `platform-admin` and prevents shared→domain leakage.

## 6. Tenant Architecture

`libs/shared/tenant` provides:

- subdomain tenant identifier resolution
- tenant context holder service
- route resolver scaffold
- CSS-variable theming application service

Frontend tenant identity is **not** an authorization boundary. Backend must enforce tenant access independently.

## 7. Authentication Architecture

`libs/shared/auth` provides:

- signal-based auth state service
- functional `authGuard`, `roleGuard`, `permissionGuard`
- functional HTTP bearer token interceptor
- auth models and login component scaffold

Current scaffold persists auth state in `sessionStorage` (browser-session scoped) and is intended to be connected to backend auth endpoints.

## 8. API Client Generation

Generated code location: `libs/shared/api-client/generated`

Command:

```bash
pnpm generate:api-client
```

Configuration:

- `tools/openapi/openapi.config.ts`
- `GETSTAREHE_OPENAPI_SCHEMA_URL` environment variable (optional override)

Generated files should not be manually edited.

## 9. State Management Strategy

- **Default:** Angular Signals in services/components
- **Streams/composition:** RxJS
- **NgRx:** opt-in for high-complexity, cross-feature workflows only (not globally enforced)

## 10. Run Locally

```bash
pnpm start:public-site
pnpm start:member-portal
pnpm start:admin-dashboard
pnpm start:platform-admin
```

## 11. Build, Test, Lint, Typecheck

```bash
pnpm build:public-site
pnpm build:member-portal
pnpm build:admin-dashboard
pnpm build:platform-admin

pnpm test:unit
pnpm test:e2e
pnpm lint
pnpm typecheck
```

## 12. Add New Features

1. Choose the correct domain and library type (`feature`, `data-access`, `ui`, `util`).
2. Generate a new Nx library with matching `scope:*` + `type:*` tags.
3. Export via `src/index.ts` public API.
4. Compose in app routes with lazy loading.
5. Keep cross-domain dependencies through shared contracts or API boundaries.

## 13. Deployment Considerations

- Independent app build artifacts under `dist/apps/<app-name>`
- SSR is enabled for `public-site`
- PWA service worker scaffold is enabled for `member-portal`
- Keep environment values externalized at deploy/runtime (API URLs, schema URLs, tenant/domain mappings)

## 14. Key Commands

- `pnpm nx show projects`
- `pnpm nx graph`
- `pnpm affected:lint`
- `pnpm affected:test`
- `pnpm affected:build`
