# Security Policy

## Overview

The EveryCred Super Admin Portal handles sensitive tenant management operations. This document describes the security controls in place and responsible disclosure guidelines.

## Authentication & Authorization

- **JWT-based authentication** — tokens issued by the backend on successful login
- **Token encryption** — JWT stored in `localStorage` encrypted with AES-256 (CryptoJS); raw tokens are never stored in plaintext
- **Route guards** — `AuthGuard` blocks unauthenticated access to all admin pages; `GuestGuard` redirects logged-in admins away from login
- **Automatic logout** — any 401 response from the API triggers immediate session clear and redirect to login
- **Client identification** — `X-Client-Type: super-admin` header is added to every request to allow the API to enforce super admin-only policies server-side

## Transport Security

- All API communication **must** use HTTPS in production
- `Strict-Transport-Security` (HSTS) should be configured at the reverse proxy / CDN layer
- CORS must be configured server-side to restrict origins to the super admin domain only

## Secret Management

| Secret | Where stored | How used |
|---|---|---|
| `NG_APP_ENCRYPTED_KEY` | `.env` (never committed) | AES key for localStorage encryption |
| `NG_APP_RECAPTCHA_SITE_KEY` | `.env` (never committed) | reCAPTCHA site key |
| Backend JWT secret | Server-only | Signs/verifies tokens |

- `.env` is listed in `.gitignore`; never commit actual values
- Rotate `NG_APP_ENCRYPTED_KEY` by deploying a new build — existing sessions will be invalidated automatically (tokens won't decrypt)
- Use secrets managers (AWS Secrets Manager, HashiCorp Vault, GCP Secret Manager) in production environments

## Input Validation

- All forms use Angular Reactive Forms with built-in validators
- Domain slug validated with `/^[a-z0-9-]+$/` to prevent injection
- Config keys validated with `/^[a-z_][a-z0-9_]*$/`
- API responses are typed — unknown fields are silently ignored by TypeScript interfaces

## Content Security

- `<meta name="robots" content="noindex, nofollow">` prevents search engine indexing
- The portal should only be accessible from corporate IP ranges via firewall rules (infrastructure-level control)

## Dependencies

- Dependencies are pinned to exact versions in `package.json`
- Run `npm audit` periodically and address HIGH/CRITICAL findings
- Keep `@angular/*`, `primeng`, and `typescript-eslint` packages up to date

## Reporting Vulnerabilities

If you discover a security issue, please **do not** open a public GitHub issue. Instead:

1. Email `security@everycred.com` with subject `[SECURITY] Super Admin Portal`
2. Include a description, reproduction steps, and potential impact
3. Allow up to 5 business days for an initial response

We will coordinate a fix and credit responsible disclosers after the vulnerability is resolved.
