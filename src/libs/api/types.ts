/**
 * Kanopi Kita API envelope contract.
 * The backend returns: { data, meta, error }.
 */

export interface ApiMeta {
  request_id?: string
  server_time?: string
  page?: number
  limit?: number
  total?: number
  total_pages?: number
  next_cursor?: string | null
}

export interface ApiSuccess<T> {
  data: T
  meta?: ApiMeta
  error?: null
}

export interface ApiPaginatedMeta extends ApiMeta {
  page: number
  limit: number
  total: number
  total_pages: number
}

export interface ApiPaginated<T> extends ApiSuccess<T[]> {
  meta: ApiPaginatedMeta
}

export interface ApiErrorBody {
  code: string
  message: string
  details?: unknown
}

export interface ApiErrorResponse {
  data: null
  meta?: ApiMeta
  error: ApiErrorBody
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiErrorResponse
