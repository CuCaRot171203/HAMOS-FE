import { ApiError } from '../lib/api'

export type StoreError = { message: string; status: number }
export function toStoreError(cause: unknown): StoreError {
  if (cause instanceof ApiError) return { message: cause.message, status: cause.status }
  if (cause && typeof cause === 'object' && 'message' in cause && typeof cause.message === 'string') {
    return { message: cause.message, status: 'status' in cause && typeof cause.status === 'number' ? cause.status : 0 }
  }
  return { message: 'Không thể xử lý yêu cầu. Vui lòng thử lại.', status: 0 }
}
