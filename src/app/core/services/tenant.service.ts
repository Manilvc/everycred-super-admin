import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API } from '@constants/api.constants';
import {
  Tenant,
  TenantKmsConfig,
  TenantActivateRequest,
  TenantKmsConfigQueryParams,
  TenantKmsConfigRequest,
  TenantKmsConfigUpdateRequest,
  TenantListData,
  TenantListParams,
  TenantRegisterQueryParams,
  TenantRegisterRequest
} from '@models/tenant.model';
import { APIResponseModel } from '@models/common.model';
import { BaseApiService } from './base-api.service';

@Injectable({ providedIn: 'root' })
export class TenantService extends BaseApiService<Tenant, TenantListData, TenantListParams> {
  private readonly httpClient = inject(HttpClient);

  override getEndpoint(): string {
    return API.TENANT_RECORDS;
  }

  override get(params?: Partial<TenantListParams>) {
    const httpParams = this.buildTenantListParams(params);
    return this.http.get<APIResponseModel<TenantListData>>(API.TENANT_RECORDS, {
      params: httpParams
    });
  }

  /** GET /v1/tenant/{tenant_id} — retrieve tenant KMS configuration */
  getTenantConfig(tenantId: string, params?: TenantKmsConfigQueryParams) {
    return this.http.get<APIResponseModel<TenantKmsConfig>>(API.TENANT_BY_ID(tenantId), {
      ...(params?.required_permission && {
        params: { required_permission: params.required_permission }
      })
    });
  }

  list(params?: Partial<TenantListParams>) {
    return this.get(params);
  }

  register(payload: TenantRegisterRequest, params?: TenantRegisterQueryParams) {
    return this.httpClient.post<APIResponseModel<Tenant>>(API.TENANT_REGISTER, payload, {
      ...(params?.required_permission && {
        params: { required_permission: params.required_permission }
      })
    });
  }

  setKmsConfig(payload: TenantKmsConfigRequest, params?: TenantKmsConfigQueryParams) {
    return this.httpClient.post<APIResponseModel<object>>(API.TENANT_KMS_CONFIG, payload, {
      ...(params?.required_permission && {
        params: { required_permission: params.required_permission }
      })
    });
  }

  /** PATCH /v1/tenant/{tenant_id} — partially update tenant configuration */
  updateTenantConfig(
    tenantId: string,
    payload: TenantKmsConfigUpdateRequest,
    params?: TenantKmsConfigQueryParams
  ) {
    return this.httpClient.patch<APIResponseModel<TenantKmsConfig>>(
      API.TENANT_BY_ID(tenantId),
      payload,
      {
        ...(params?.required_permission && {
          params: { required_permission: params.required_permission }
        })
      }
    );
  }

  /** DELETE /v1/tenant/{tenant_id} — delete tenant configuration from KMS */
  deleteTenant(tenantId: string, params?: TenantKmsConfigQueryParams) {
    return this.httpClient.delete<APIResponseModel<object>>(API.TENANT_BY_ID(tenantId), {
      ...(params?.required_permission && {
        params: { required_permission: params.required_permission }
      })
    });
  }

  activate(tenantId: string, payload: TenantActivateRequest = {}) {
    return this.httpClient.post<APIResponseModel<Tenant>>(
      API.TENANT_ACTIVATE(tenantId),
      payload
    );
  }

  private buildTenantListParams(params?: Partial<TenantListParams>): HttpParams {
    let httpParams = new HttpParams();
    if (!params) {
      return httpParams.set('offset', '0').set('limit', '20');
    }

    const offset = params.offset ?? 0;
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 100);

    httpParams = httpParams.set('offset', String(offset)).set('limit', String(limit));

    if (params.status) {
      httpParams = httpParams.set('status', params.status);
    }
    if (params.required_permission) {
      httpParams = httpParams.set('required_permission', params.required_permission);
    }

    return httpParams;
  }

  /** Normalize list API response into { list, total } */
  static parseListResponse(res: APIResponseModel<TenantListData>): TenantListData {
    const data: unknown = res.data;

    if (Array.isArray(data)) {
      return { list: data as Tenant[], total: data.length };
    }

    if (data && typeof data === 'object') {
      const record = data as Record<string, unknown>;
      const list = (record['list'] ??
        record['records'] ??
        record['items'] ??
        record['tenants'] ??
        []) as Tenant[];
      const total = Number(record['total'] ?? record['count'] ?? list.length);
      return { list, total };
    }

    return { list: [], total: 0 };
  }
}
