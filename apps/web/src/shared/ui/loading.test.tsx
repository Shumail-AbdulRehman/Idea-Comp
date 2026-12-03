// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { LoadingPage } from './loading'
import type { LoadingLayout } from './loading'

afterEach(cleanup)

const layouts: LoadingLayout[] = ['desk', 'scorecard', 'list', 'board', 'brief', 'control', 'results', 'roster']

it.each(layouts)('announces the %s placeholder by its label and hides the shapes from screen readers', layout => {
  const { container } = render(<LoadingPage layout={layout} label="Loading the standings" />)
  const status = screen.getByRole('status')
  expect(status).toHaveAttribute('aria-busy', 'true')
  expect(status).toHaveTextContent('Loading the standings')
  expect(container.querySelector('.pr-loading-shapes')).toHaveAttribute('aria-hidden', 'true')
  expect(container.querySelectorAll('.pr-bone').length).toBeGreaterThan(5)
})

it('draws the top bar only when asked to, for loads that happen before the session is known', () => {
  const { container, rerender } = render(<LoadingPage layout="desk" label="Loading your desk" />)
  expect(container.querySelector('.pr-loading-bar-shell')).toBeNull()
  rerender(<LoadingPage withShell layout="desk" label="Loading your desk" />)
  expect(container.querySelector('.pr-loading-bar-shell')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.getByRole('main')).toContainElement(screen.getByRole('status'))
})
