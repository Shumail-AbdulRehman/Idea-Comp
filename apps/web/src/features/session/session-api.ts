import { z } from 'zod'
import { sessionSchema } from '@pitchrank/contracts/session'
import { jsonRequest, request } from '../../shared/http/client'

export const sessionKey = ['session'] as const
export const currentSession = () => request('/session', sessionSchema)
export const login = (identifier: string, password: string) => request('/session', sessionSchema, jsonRequest('POST', { identifier, password }))
export const logout = (csrfToken: string) => request('/session', z.undefined(), { method: 'DELETE', headers: { 'X-CSRF-Token': csrfToken } })
