import type { ZodType } from 'zod'

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message) }
}

export async function request<T>(path: string, schema: ZodType<T>, options: RequestInit = {}): Promise<T> {
  const response = await fetch('/api' + path, { ...options, credentials: 'same-origin', cache: 'no-store' })
  const payload = response.status === 204 ? undefined : await response.json().catch(() => undefined)
  if (!response.ok) {
    const fail = payload?.error
    throw new ApiError(response.status, typeof fail?.code === 'string' ? fail.code : 'REQUEST_FAILED',
      typeof fail?.message === 'string' ? fail.message : 'PitchRank could not complete the request.')
  }
  const parsed = schema.safeParse(payload)
  if (!parsed.success) throw new ApiError(502, 'RESPONSE_MISMATCH', 'Reload PitchRank to make sure you have the latest version.')
  return parsed.data
}

export function jsonRequest(method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', body: unknown, csrfToken?: string): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json', ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}) },
    body: JSON.stringify(body),
  }
}
