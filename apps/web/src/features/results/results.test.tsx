// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { Results } from '@pitchrank/contracts/results'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { resultsCsv, resultsCsvFilename } from './results-csv'
import { routes } from './route'

const competitionId = 'af671bee-a624-44e9-8001-000000000001'
const panel = ['Amira Reyes', 'Ben Chen', 'Nora Moore'].map((name, index) => ({
  id: 'af671bee-a624-44e9-8001-00000000002' + index,
  name,
  seat: index + 1,
}))
const final: Results = {
  competitionId, name: 'Launchpad 26', status: 'COMPLETED', panel, maximum: 150, maximumPerJudge: 50,
  teams: [
    { name: 'FieldSense, Inc.', project: 'A "field" monitor', pitchOrder: 3, rank: 1, tied: false, total: 132, scores: [43, 45, 44] },
    { name: 'Stitchline', project: 'Inventory for workshops', pitchOrder: 11, rank: 2, tied: true, total: 123, scores: [44, 39, 40] },
    { name: 'Rentwise', project: 'Screening for managers', pitchOrder: 10, rank: 2, tied: true, total: 123, scores: [37, 45, 41] },
    { name: 'Brightwire', project: 'Grid planning', pitchOrder: 17, rank: 3, tied: false, total: 122, scores: [37, 41, 44] },
  ].map(({ scores, ...team }, index) => ({
    ...team,
    id: 'af671bee-a624-44e9-8001-00000000003' + index,
    percentage: team.total / 150 * 100,
    judgeTotals: panel.map((judge, index) => ({ judgeId: judge.id, total: scores[index]! })).reverse(),
  })),
}

function RoutedResults() {
  return useRoutes(routes)
}

function openResults(status: 'SETUP' | 'JUDGING' | 'COMPLETED') {
  const fetcher = vi.fn(async (path: string) => {
    switch (path) {
      case '/api/session':
        return Response.json({
          user: { id: 'af671bee-a624-44e9-8001-000000000010', displayName: 'Organizer', role: 'ORGANIZER' },
          csrfToken: 'test-session-token-for-a-browser-fixture',
          expiresAt: '2026-12-02T23:59:59.000Z',
        })
      case '/api/organizer/presentation':
        return Response.json({
          competitionId, name: final.name, logoUrl: 'https://example.test/launchpad.png', status,
          currentTeamId: null, judges: [], teams: [], required: 12, submitted: 0,
        })
      case '/api/results':
        return status === 'COMPLETED' ? Response.json(final) : Response.json({
          error: { code: 'RESULTS_NOT_READY', message: 'Final results are available once judging closes.' },
        }, { status: 409 })
      default:
        throw new Error('Unexpected request to ' + path)
    }
  })
  vi.stubGlobal('fetch', fetcher)
  const queries = new QueryClient()
  render(<QueryClientProvider client={queries}>
    <MemoryRouter initialEntries={['/organizer/results']}><RoutedResults /></MemoryRouter>
  </QueryClientProvider>)
  return fetcher
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Organizer results', () => {
  it.each([['SETUP', 'Setting up'], ['JUDGING', 'Judging open']] as const)(
    'shows the control room link and %s event status after a 409',
    async (status, label) => {
      const fetcher = openResults(status)
      expect(await screen.findByRole('heading', { name: 'Results appear when judging closes' })).toBeDefined()
      expect(screen.getByRole('link', { name: 'Go to the control room' }).getAttribute('href')).toBe('/organizer')
      expect(screen.getByRole('status').textContent).toBe(label)
      expect(screen.getByRole('banner').querySelector('img')?.src).toBe('https://example.test/launchpad.png')
      expect(screen.queryByRole('button', { name: 'Export CSV' })).toBeNull()
      expect(fetcher).toHaveBeenCalledWith('/api/results', expect.any(Object))
    },
  )

  it('puts every team placed 1st to 3rd on the podium, ties included, and lists full standings in order', async () => {
    openResults('COMPLETED')
    expect(await screen.findByRole('heading', { name: 'Final results' })).toBeDefined()
    expect(screen.getByText('All 12 ballots counted. Ties share a rank.')).toBeDefined()
    const podium = within(screen.getByRole('list', { name: 'Podium' }))
    expect(podium.getAllByRole('heading').map(element => element.textContent)).toEqual([
      'FieldSense, Inc.', 'Stitchline', 'Rentwise', 'Brightwire',
    ])
    expect(podium.getAllByText('2nd · tied')).toHaveLength(2)
    expect(podium.getByText('3rd')).toBeDefined()
    expect(podium.getByText('132', { exact: false }).textContent).toBe('132 / 150')

    const table = within(screen.getByRole('table', { name: 'Full standings' }))
    expect(table.getAllByRole('columnheader').map(element => element.textContent)).toEqual([
      'Rank', 'Team', ...panel.map(judge => judge.name), 'Total', '%',
    ])
    const rows = table.getAllByRole('row').slice(1)
    expect(rows.map(row => within(row).getByRole('rowheader').textContent)).toEqual([
      'FieldSense, Inc.Pitch 03', 'StitchlinePitch 11', 'RentwisePitch 10', 'BrightwirePitch 17',
    ])
    expect(table.getAllByText('tied')).toHaveLength(2)
    const scores = rows.map(row => within(row).getAllByRole('cell').slice(1).map(cell => cell.textContent))
    expect(scores[0]).toEqual(['43', '45', '44', '132', '88.0'])
    const csvRows = resultsCsv(final).trimEnd().split('\r\n').slice(1)
    expect(csvRows).toHaveLength(rows.length)
    expect(csvRows.map(row => row.split(',').slice(-5).map(cell => cell.replaceAll('"', '')))).toEqual(scores)

    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    fireEvent.click(screen.getByRole('button', { name: 'Print' }))
    expect(print).toHaveBeenCalledOnce()
  })

  it('escapes commas, quotes and multiline fields and protects formula-like cells', () => {
    const team = final.teams[0]!
    expect(resultsCsv({ ...final, teams: [team] })).toContain(
      '1,3,"FieldSense, Inc.","A ""field"" monitor",43,45,44,132,"88.0"\r\n',
    )
    expect(resultsCsv({
      ...final,
      teams: [{ ...team, name: '  =2+2', project: 'Line one\nLine two' }],
    })).toContain(`1,3,"'  =2+2","Line one\nLine two",`)
    expect(resultsCsvFilename(final.name)).toBe('Launchpad-26-results.csv')
  })
})
