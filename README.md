# EveryCred Super Admin Portal

Angular 19 super admin portal for managing EveryCred tenants.

## Features

- **Authentication** — Secure super admin login with encrypted token storage
- **Dashboard** — Platform-wide stats: total/active/pending tenants, plan breakdown
- **Tenant Management**
  - List all tenants with search, status, and plan filters
  - Register new tenants (`TenantRegisterRequest`)
  - View tenant details and activate pending tenants (`TenantActivateRequest`)
  - KMS tenant configuration (`TenantKmsConfigRequest` via `POST /v1/tenant/`)

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Angular 19 (standalone components, signals) |
| UI | PrimeNG 19 + Tailwind CSS |
| HTTP | Angular HttpClient + functional interceptors |
| State | Angular signals |
| Forms | Angular Reactive Forms |
| i18n | @ngx-translate |
| Crypto | CryptoJS (localStorage encryption) |
| Linting | ESLint 9 + angular-eslint + Prettier |

## Project Structure

```
src/
├── app/
│   ├── auth/                    # Login, Logout
│   ├── core/
│   │   ├── constants/           # API endpoints, route enums, enums, storage keys
│   │   ├── guards/              # AuthGuard, GuestGuard
│   │   ├── interceptors/        # Token + error HTTP interceptors
│   │   ├── layouts/             # AuthLayout, MainLayout (sidebar)
│   │   ├── models/              # TypeScript interfaces
│   │   ├── routes/              # App routes
│   │   └── services/            # Auth, Tenant, Storage, Toaster, Logger services
│   └── pages/
│       ├── dashboard/           # Stats overview
│       └── tenants/             # Tenant list, register, detail, config
├── environments/                # Per-server environment files
└── styles.scss                  # Global styles + PrimeNG token overrides
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm 9+

### Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Fill in NG_APP_ENCRYPTED_KEY and NG_APP_RECAPTCHA_SITE_KEY

# Start development server
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Build Configurations

| Script | Environment |
|---|---|
| `npm run build:prod` | Production (`environment.prod.ts`) |
| `npm run build:staging` | Staging (`environment.staging.ts`) |
| `npm run build:viitorcloud` | Viitor Cloud (`environment.viitorcloud.ts`) |
| `npm run build:us` | US region (`environment.us.ts`) |
| `npm run build:demo-us` | Demo US (`environment.demo-us.ts`) |

## Code Quality

```bash
# Lint
npm run lint

# Auto-fix lint issues
npm run lint:fix

# Format with Prettier
npm run format

# Check formatting
npm run format:check
```

## API Integration

### Tenant APIs

| Operation | Method | Endpoint | Request Type |
|---|---|---|---|
| List tenants | `GET` | `/v1/tenant/records` | `TenantListParams` |
| Get tenant | `GET` | `/super-admin/tenants/:id` | — |
| Register tenant | `POST` | `/v1/tenant/register` | `TenantRegisterRequest` |
| Activate tenant | `POST` | `/super-admin/tenants/:id/activate` | `TenantActivateRequest` |
| Set KMS config | `POST` | `/v1/tenant` | `TenantKmsConfigRequest` |
| Update KMS config | `PATCH` | `/v1/tenant/{tenant_id}` | `TenantKmsConfigUpdateRequest` |
| Delete tenant config | `DELETE` | `/v1/tenant/{tenant_id}` | — (path: tenant `uuid`) |

### Request Types

```typescript
TenantRegisterRequest { name, subdomain, domain }

TenantListParams { offset?, limit?, status?, required_permission? }

TenantKmsConfigRequest {
  tenant_id, db_host, db_port, db_name, db_user, db_password, storage_backend,
  s3_*, proxy_base_url?, recaptcha_site_key?, recaptcha_secret_key?
}

TenantKmsConfigUpdateRequest — partial fields for PATCH (secrets omitted if unchanged)

TenantActivateRequest { notes?, activation_date? }
```

## Security

- JWT tokens stored encrypted in `localStorage` (AES-256 via CryptoJS)
- `Authorization: Bearer <token>` header injected by `HttpTokenInterceptor`
- `X-Client-Type: super-admin` header added to all requests
- Automatic redirect to login on 401 responses
- `AuthGuard` protects all admin routes; `GuestGuard` prevents logged-in users from accessing auth pages
- Environment secrets loaded from `.env` (never committed)

See [SECURITY.md](./SECURITY.md) for the full security policy.
