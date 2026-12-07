import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { ReadingState } from '../../features/session/judge-frame'
import { PageSkeleton, type PageSkeletonKey } from './loading'
import type { ShellFreshness } from './shell'

type QuerySnapshot = Pick<UseQueryResult, 'data' | 'dataUpdatedAt' | 'isError' | 'fetchStatus'>
type Freshness = { state: 'live' | 'reconnecting'; updatedAt: number }
type Report = (value: Freshness | undefined) => void

const ReportFreshness = createContext<Report | undefined>(undefined)
const ReadFreshness = createContext<ShellFreshness | undefined>(undefined)

export function FreshnessProvider({ report, freshness, children }: {
  report: Report
  freshness?: ShellFreshness
  children: ReactNode
}) {
  return <ReportFreshness.Provider value={report}>
    <ReadFreshness.Provider value={freshness}>{children}</ReadFreshness.Provider>
  </ReportFreshness.Provider>
}

export function usePageFreshness() {
  return useContext(ReadFreshness)
}

function queryFreshness(query: QuerySnapshot | undefined): Freshness | undefined {
  if (query?.data === undefined) return
  return {
    state: query.isError || query.fetchStatus === 'paused' ? 'reconnecting' : 'live',
    updatedAt: query.dataUpdatedAt,
  }
}

export function useFrameFreshness(fallback?: QuerySnapshot, secondary?: QuerySnapshot) {
  const [reported, report] = useState<Freshness>()
  const primary = queryFreshness(fallback)
  const secondaryStatus = queryFreshness(secondary)
  const current = reported ?? (secondaryStatus?.state === 'reconnecting' ? secondaryStatus : primary)
  const reconnecting = current?.state === 'reconnecting'
  const [time, setTime] = useState(Date.now)
  useEffect(() => {
    if (!reconnecting) return
    const tick = () => setTime(Date.now())
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [reconnecting])

  const freshness: ShellFreshness | undefined = current && (current.state === 'live'
    ? { state: 'live' }
    : { state: 'reconnecting', seconds: Math.max(0, Math.floor((time - current.updatedAt) / 1000)) })
  return { report, freshness }
}

export function PageState<T>({ query, page, label, errorTitle, children }: {
  query: Pick<UseQueryResult<T>, 'data' | 'isError' | 'isPending' | 'fetchStatus' | 'dataUpdatedAt' | 'error' | 'refetch'>
  page: PageSkeletonKey
  label: string
  errorTitle: string
  children: (data: T) => ReactNode
}) {
  const report = useContext(ReportFreshness)
  const snapshot = queryFreshness(query)
  const state = snapshot?.state
  const updatedAt = snapshot?.updatedAt
  const waiting = query.data === undefined && query.isPending
  const [skeletonShown, setSkeletonShown] = useState(false)

  useEffect(() => {
    report?.(state && updatedAt !== undefined ? { state, updatedAt } : undefined)
    return () => report?.(undefined)
  }, [report, state, updatedAt])

  useEffect(() => {
    if (!waiting) return
    setSkeletonShown(false)
    const timer = setTimeout(() => setSkeletonShown(true), 200)
    return () => clearTimeout(timer)
  }, [waiting])

  if (waiting) return <PageSkeleton key={page} page={page} label={label} />
  if (query.data === undefined) {
    return <ReadingState title={errorTitle} error={query.error} retry={() => void query.refetch()} />
  }
  return <div className="pr-page-content" data-from-skeleton={skeletonShown || undefined}>{children(query.data)}</div>
}
