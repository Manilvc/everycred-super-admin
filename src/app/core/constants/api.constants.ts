import { environment } from '@environment/environment';

const BASE = environment.adminApiUrl;
const AUTH_BASE = environment.apiUrl;

export const API = {
  // ── Auth ──────────────────────────────────────────────────────────────────
  LOGIN: `${AUTH_BASE}/super-admin/auth/login`,
  LOGOUT: `${AUTH_BASE}/super-admin/auth/logout`,
  FORGOT_PASSWORD: `${AUTH_BASE}/super-admin/auth/forget/password`,
  RESET_PASSWORD: `${AUTH_BASE}/super-admin/auth/forget/password/verify`,
  PROFILE: `${AUTH_BASE}/super-admin/auth/user`,

  // ── Dashboard ─────────────────────────────────────────────────────────────
  DASHBOARD: `${BASE}/dashboard`,

  // ── Tenant ────────────────────────────────────────────────────────────────
  /** GET /v1/tenant/records — paginated tenant list (admin) */
  TENANT_RECORDS: `${AUTH_BASE}/tenant/records`,
  /** GET/PATCH/DELETE /v1/tenant/{tenant_id} */
  TENANT_BY_ID: (tenantId: string) => `${AUTH_BASE}/tenant/${tenantId}`,
  /** POST /v1/tenant/register — register tenant and provision KMS key */
  TENANT_REGISTER: `${AUTH_BASE}/tenant/register`,
  /** POST /v1/tenant — create or replace tenant configuration in KMS */
  TENANT_KMS_CONFIG: `${AUTH_BASE}/tenant`,
  TENANT_ACTIVATE: (id: string) => `${BASE}/tenant/${id}/activate`
};
