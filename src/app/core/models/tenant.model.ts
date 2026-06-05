import { TENANT_PLAN, TENANT_STATUS } from '@constants/app.enums';

// ── Request types matching the API contract ──────────────────────────────────

/** POST /v1/tenant/register — query params */
export interface TenantRegisterQueryParams {
  required_permission?: string;
}

/** POST /v1/tenant/register — register tenant and provision KMS key */
export interface TenantRegisterRequest {
  name: string;
  subdomain: string;
  domain: string;
}

export interface TenantActivateRequest {
  notes?: string;
  activation_date?: string;
}

export type StorageBackend = 'local' | 's3';

/** POST /v1/tenant — query params */
export interface TenantKmsConfigQueryParams {
  required_permission?: string;
}

/** GET /v1/tenant/{tenant_id} — tenant configuration in KMS / Secrets Manager */
export interface TenantKmsConfig {
  tenant_id: string;
  kms_key_alias?: string | null;
  db_host: string;
  db_port: number;
  db_name: string;
  db_user: string;
  db_password_set: boolean;
  storage_backend: StorageBackend;
  s3_access_key_set?: boolean;
  s3_secret_key_set?: boolean;
  s3_region?: string | null;
  s3_public_bucket?: string | null;
  s3_private_bucket?: string | null;
  s3_base_url?: string | null;
  proxy_base_url?: string | null;
  recaptcha_site_key?: string | null;
  recaptcha_secret_key_set?: boolean;
}

/** POST /v1/tenant — create or replace tenant configuration in KMS / Secrets Manager */
export interface TenantKmsConfigRequest {
  tenant_id: string;
  db_host: string;
  db_port: number;
  db_name: string;
  db_user: string;
  db_password: string;
  storage_backend: StorageBackend;
  s3_access_key?: string;
  s3_secret_key?: string;
  s3_region?: string;
  s3_public_bucket?: string;
  s3_private_bucket?: string;
  s3_base_url?: string;
  proxy_base_url?: string;
  recaptcha_site_key?: string;
  recaptcha_secret_key?: string;
}

/** PATCH /v1/tenant/{tenant_id} — partial update (only provided fields are sent) */
export type TenantKmsConfigUpdateRequest = Partial<
  Omit<TenantKmsConfigRequest, 'tenant_id'>
>;

/** GET /v1/tenant/records — query params */
export type TenantRecordsStatusFilter = 'active' | 'inactive';

export interface TenantListParams {
  offset?: number;
  limit?: number;
  status?: TenantRecordsStatusFilter;
  required_permission?: string;
}

export interface TenantListData {
  list: Tenant[];
  total: number;
}

/** Resolve tenant identifier from list/detail API records (uuid is primary). */
export function resolveTenantId(
  tenant: Partial<Pick<Tenant, 'uuid' | '_id' | 'id'>>
): string {
  return tenant.uuid ?? tenant._id ?? tenant.id ?? '';
}

export interface Tenant {
  uuid?: string;
  _id?: string;
  id?: string;
  name: string;
  subdomain?: string;
  domain: string;
  admin_email?: string;
  admin_name?: string;
  plan?: TENANT_PLAN;
  status?: TENANT_STATUS | TenantRecordsStatusFilter;
  country?: string;
  phone?: string;
  organization_size?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
  activated_at?: string;
  config_count?: number;
}

// ── Dashboard stats ───────────────────────────────────────────────────────────

export interface DashboardStats {
  total_tenants: number;
  active_tenants: number;
  pending_tenants: number;
  inactive_tenants: number;
  suspended_tenants: number;
  tenants_by_plan: {
    starter: number;
    professional: number;
    enterprise: number;
  };
  recent_registrations: number;
  registrations_this_month: number;
}
