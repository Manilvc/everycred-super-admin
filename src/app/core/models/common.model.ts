import { SORT_TYPE } from '@constants/app.enums';

export interface APIResponseModel<T> {
  status: boolean;
  statusCode: number;
  message: string;
  data: T;
  error: [] | null;
}

export interface EntityList<T> {
  list: T[] | null;
  total: number;
}

export interface EntityParams {
  page: number;
  size: number;
  sort?: SORT_TYPE;
  search?: string;
  status?: string;
}

export type KeyValue = Record<string, unknown>;

export interface OptionDetail {
  label: string;
  value: string;
}

export type NullableString = string | null;
export type NullableNumber = number | null;
export type NullableBoolean = boolean | null;
