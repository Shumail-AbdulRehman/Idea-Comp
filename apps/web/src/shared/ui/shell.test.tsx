// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { Shell } from './shell'

afterEach(cleanup)

describe('Stage Desk shell', () => {
  it('identifies the active destination and the judge', () => {
    render(
      <MemoryRouter initialEntries={['/judge']}>
        <Shell basePath="/judge" event="Launchpad" state="Judging in progress" judge={{ name: 'Amira Reyes', seat: 1, panelSize: 3 }}>
          <h1>Judging desk</h1>
        </Shell>
      </MemoryRouter>,
    )
    const nav = within(screen.getByRole('navigation', { name: 'Judge workspace' }))
    expect(nav.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe('page')
    expect(nav.getByRole('link', { name: 'Leaderboard' }).getAttribute('href')).toBe('/judge/leaderboard')
    expect(screen.getByText('Amira Reyes')).toBeDefined()
    expect(screen.getByText('Judge', { exact: true })).toBeDefined()
  })
})
