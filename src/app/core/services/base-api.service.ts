import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { APIResponseModel } from '@models/common.model';

@Injectable({ providedIn: 'root' })
export abstract class BaseApiService<T, U, V> {
  protected http = inject(HttpClient);

  abstract getEndpoint(): string;

  get(params?: Partial<V>) {
    const httpParams = this.buildHttpParams(params);
    return this.http.get<APIResponseModel<U>>(this.getEndpoint(), { params: httpParams });
  }

  getById(_id: string) {
    return this.http.get<APIResponseModel<T>>(`${this.getEndpoint()}/${_id}`);
  }

  create(data: Partial<T>) {
    return this.http.post<APIResponseModel<T>>(this.getEndpoint(), data);
  }

  update(_id: string, data: Partial<T>) {
    return this.http.put<APIResponseModel<T>>(`${this.getEndpoint()}/${_id}`, data);
  }

  delete(_id: string) {
    return this.http.delete<APIResponseModel<object>>(`${this.getEndpoint()}/${_id}`);
  }

  protected buildHttpParams(partial: Partial<V> | undefined): HttpParams {
    let params = new HttpParams();
    if (!partial) return params;

    Object.entries(partial).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params = params.set(key, String(value));
      }
    });

    return params;
  }
}
