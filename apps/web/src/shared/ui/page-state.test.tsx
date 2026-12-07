// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { FreshnessProvider, PageState, useFrameFreshness } from './page-state'

type Query = ComponentProps<typeof PageState<string>>['query']
const pending: Query = {
  data: undefined, error: null, dataUpdatedAt: 0, isPending: true, isError: false, fetchStatus: 'fetching', refetch: vi.fn(),
}

function Page({ query }: { query: Query }) {
  const frame = useFrameFreshness()
  return <FreshnessProvider {...frame}>
    <output aria-label="Freshness">{frame.freshness?.state}</output>
    <PageState page="teams" label="Loading teams" errorTitle="Teams unavailable" query={query}>
      {data => <p>{data}</p>}
    </PageState>
  </FreshnessProvider>
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('shows only the content skeleton after 200 ms and fades in the rendered data', () => {
  vi.useFakeTimers()
  const { rerender } = render(<Page query={pending} />)
  expect(screen.queryByText('Loading teams')).toBeNull()
  act(() => vi.advanceTimersByTime(199))
  expect(screen.queryByText('Loading teams')).toBeNull()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.getByText('Loading teams').closest('[aria-busy="true"]')?.getAttribute('data-page')).toBe('teams')
  rerender(<Page query={{ ...pending, data: 'Team One', isPending: false }} />)
  expect(screen.getByText('Team One').parentElement?.getAttribute('data-from-skeleton')).toBe('true')
  expect(screen.queryByText('Loading teams')).toBeNull()
})

it('keeps one content node during refresh and after a failed refresh', () => {
  vi.useFakeTimers()
  const cached = { ...pending, data: 'Team One', isPending: false, dataUpdatedAt: Date.now() }
  const { rerender } = render(<Page query={cached} />)
  const content = screen.getByText('Team One')
  expect(screen.getByLabelText('Freshness').textContent).toBe('live')
  act(() => vi.advanceTimersByTime(250))
  expect(screen.queryByText('Loading teams')).toBeNull()
  rerender(<Page query={{ ...cached, isError: true, error: new Error('Offline'), fetchStatus: 'idle' }} />)
  expect(screen.getByText('Team One')).toBe(content)
  expect(screen.getByLabelText('Freshness').textContent).toBe('reconnecting')
  rerender(<Page query={{ ...cached, data: 'Team Two', fetchStatus: 'idle' }} />)
  expect(screen.getByLabelText('Freshness').textContent).toBe('live')
  expect(screen.getByText('Team Two')).toBe(content)
})

it('uses the existing reading state and retry for a cold error', () => {
  const refetch = vi.fn()
  render(<Page query={{ ...pending, isError: true, isPending: false, fetchStatus: 'idle', error: new Error('Offline'), refetch }} />)
  expect(screen.getByRole('heading', { name: 'Teams unavailable' })).toBeDefined()
  expect(screen.getByText('Offline')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(refetch).toHaveBeenCalledOnce()
  expect(screen.queryByText('Loading teams')).toBeNull()
})
