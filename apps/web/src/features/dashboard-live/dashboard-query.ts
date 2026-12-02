import { queryOptions } from '@tanstack/react-query'
import { dashboardSchema } from '@pitchrank/contracts/dashboard'
import { request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'

export function dashboardQuery(userId: string) {
  return queryOptions({
    queryKey: ['judge-dashboard', userId] as const,
    queryFn: ({ signal }) => request('/judge/dashboard', dashboardSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })
}
