// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { LoadingPage, PageSkeleton, type PageSkeletonKey } from './loading'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const pages: PageSkeletonKey[] = [
  'events', 'setup', 'control', 'teams', 'judges', 'criteria',
  'results', 'desk', 'jteams', 'brief', 'score', 'board',
]

it.each(pages)('announces the %s placeholder after 200 ms and hides the shapes', page => {
  const { container } = render(<PageSkeleton page={page} label="Loading this page" />)
  act(() => vi.advanceTimersByTime(199))
  expect(container).toBeEmptyDOMElement()

  act(() => vi.advanceTimersByTime(1))
  const status = screen.getByRole('status')
  expect(status).toHaveAttribute('aria-busy', 'true')
  expect(status).toHaveAttribute('aria-live', 'polite')
  expect(status).toHaveAttribute('data-page', page)
  expect(status).toHaveTextContent('Loading this page')
  expect(container.querySelector('.pr-loading-shapes')).toHaveAttribute('aria-hidden', 'true')
  expect(container.querySelectorAll('.pr-bone').length).toBeGreaterThan(5)
  expect(container.querySelector('header, nav, [role="tablist"]')).toBeNull()
})

it.each(['teams', 'results'] as const)('mirrors both actions on the %s page', page => {
  const { container } = render(<PageSkeleton page={page} label="Loading this page" />)
  act(() => vi.advanceTimersByTime(200))
  expect(container.querySelectorAll('.pr-loading-action')).toHaveLength(2)
})

it('maps old scorecard callers to the score skeleton without drawing a fake bar', () => {
  const { container } = render(<LoadingPage withShell layout="scorecard" label="Loading scorecard" />)
  act(() => vi.advanceTimersByTime(200))
  expect(screen.getByRole('main')).toContainElement(screen.getByRole('status'))
  expect(screen.getByRole('status')).toHaveAttribute('data-page', 'score')
  expect(container.querySelector('.pr-loading-bar-shell')).toBeNull()
})
