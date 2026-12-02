// Query timers pause in hidden tabs. Return to an event view with fresh data.
export const eventRefresh = {
  refetchInterval: 4_000,
  refetchOnWindowFocus: 'always',
  refetchOnReconnect: 'always',
} as const
