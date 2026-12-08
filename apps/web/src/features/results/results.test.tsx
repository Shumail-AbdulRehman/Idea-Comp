// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { EventSummary } from '@pitchrank/contracts/events'
import type { Results } from '@pitchrank/contracts/results'
import { MemoryRouter, useLocation, useRoutes } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { FinalResults } from './results'
import { resultsCsv, resultsCsvFilename } from './results-csv'
import { eventPaths } from '../organizer-event/event-api'
import { routes } from './route'

const competitionId = 'af671bee-a624-44e9-8001-000000000001'
const currentEventId = 'af671bee-a624-44e9-8001-000000000002'
const panel = ['Amira Reyes', 'Ben Chen', 'Nora Moore'].map((name, index) => ({
  id: 'af671bee-a624-44e9-8001-00000000002' + index,
  name,
  seat: index + 1,
}))
const final: Results = {
  competitionId, name: 'Launchpad 26', status: 'COMPLETED', panel, maximum: 165, maximumPerJudge: 55,
  teams: [
    { name: 'FieldSense, Inc.', project: 'A "field" monitor', pitchOrder: 3, rank: 1, tied: false, total: 132, scores: [43, 45, 44] },
    { name: 'Stitchline', project: 'Inventory for workshops', pitchOrder: 11, rank: 2, tied: true, total: 123, scores: [44, 39, 40] },
    { name: 'Rentwise', project: 'Screening for managers', pitchOrder: 10, rank: 2, tied: true, total: 123, scores: [37, 45, 41] },
    { name: 'Brightwire', project: 'Grid planning', pitchOrder: 17, rank: 3, tied: false, total: 122, scores: [37, 41, 44] },
  ].map(({ scores, ...team }, index) => ({
    ...team,
    id: 'af671bee-a624-44e9-8001-00000000003' + index,
    average: Number((team.total / panel.length).toFixed(1)),
    percentage: team.total / 165 * 100,
    judgeTotals: panel.map((judge, index) => ({ judgeId: judge.id, total: scores[index]! })).reverse(),
  })),
}

const live: Results = {
  ...final, status: 'JUDGING', final: false, teams: final.teams.slice(0, 1),
  waiting: [{ ...final.teams[1]!, submitted: 2 }, { ...final.teams[3]!, submitted: 0 }],
}

beforeAll(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.removeAttribute('open') } },
  })
})

function RoutedResults() {
  const location = useLocation()
  const element = useRoutes(routes)
  return <><output aria-label="Current path">{location.pathname}</output>{element}</>
}

function openResults(
  status: 'SETUP' | 'JUDGING' | 'COMPLETED',
  { isPast = false, legacy = false }: { isPast?: boolean; legacy?: boolean } = {},
) {
  const event = {
    id: competitionId, name: final.name, edition: 'Startup track', status, isCurrent: !isPast,
    createdAt: '2026-12-02T12:00:00.000Z', startedAt: null,
    completedAt: status === 'COMPLETED' ? '2026-12-03T12:00:00.000Z' : null,
    teamCount: 4, activeTeamCount: 4, judgeCount: 3, activeCriterionCount: 10, tracks: [],
    submittedBallots: status === 'COMPLETED' ? 12 : 0, requiredBallots: 12,
    winnerTeamName: status === 'COMPLETED' ? final.teams[0]!.name : null,
  } satisfies EventSummary
  const current = isPast ? {
    ...event, id: currentEventId, name: 'Launchpad 27', status: 'JUDGING', isCurrent: true,
    completedAt: null, winnerTeamName: null,
  } satisfies EventSummary : event
  const fetcher = vi.fn(async (path: string, options?: RequestInit) => {
    if (path === '/api/organizer/presentation/lifecycle' && options?.method === 'POST') {
      return Response.json({
        competitionId, name: final.name, status: 'JUDGING', currentTeamId: null, judges: [], teams: [], required: 12, submitted: 12,
      })
    }
    switch (path) {
      case '/api/session':
        return Response.json({
          user: { id: 'af671bee-a624-44e9-8001-000000000010', displayName: 'Organizer', role: 'ORGANIZER' },
          csrfToken: 'test-session-token-for-a-browser-fixture',
          expiresAt: '2026-12-02T23:59:59.000Z',
        })
      case '/api/organizer/events':
        return Response.json(isPast ? [current, event] : [current])
      case `/api${eventPaths(competitionId).controlRoom}`:
        return Response.json(event)
      case '/api/organizer/presentation':
        return Response.json({
          competitionId: current.id, name: current.name, logoUrl: 'https://example.test/launchpad.png', status: current.status,
          currentTeamId: final.teams[3]!.id, judges: panel,
          teams: [final.teams[0]!, final.teams[1]!, final.teams[3]!].map(team => ({ ...team, ballots: [] })),
          required: 12, submitted: 0,
        })
      case `/api/results/${competitionId}`:
        return status === 'COMPLETED' ? Response.json(final) : status === 'JUDGING' ? Response.json(live) : Response.json({
          error: { code: 'RESULTS_NOT_READY', message: 'Final results are available once judging closes.' },
        }, { status: 409 })
      default:
        throw new Error('Unexpected request to ' + path)
    }
  })
  vi.stubGlobal('fetch', fetcher)
  const queries = new QueryClient()
  render(<QueryClientProvider client={queries}>
    <MemoryRouter initialEntries={[legacy ? '/organizer/results' : eventPaths(competitionId).results]}>
      <RoutedResults />
    </MemoryRouter>
  </QueryClientProvider>)
  return fetcher
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Organizer results', () => {
  it('shows the Setup note on a direct Results URL', async () => {
    openResults('SETUP')
    expect(await screen.findByRole('heading', { name: 'Results appear once judging starts' })).toBeDefined()
    expect(screen.getByRole('link', { name: 'Open setup' }).getAttribute('href')).toBe(eventPaths(competitionId).controlRoom)
    expect(screen.queryByRole('button', { name: 'Export CSV' })).toBeNull()
  })

  it('shows provisional ranks and outstanding ballots with no print or export action', async () => {
    openResults('JUDGING')
    expect(await screen.findByRole('heading', { name: 'Standings so far' })).toBeDefined()
    expect(await screen.findByText(/1 team ranked, 1 waiting for ballots, 1 still to pitch/)).toBeDefined()
    const waiting = within(screen.getByRole('region', { name: 'Waiting for ballots' }))
    expect(waiting.getByText('Stitchline')).toBeDefined()
    expect(waiting.getByText('1 to go')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Export CSV' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Print' })).toBeNull()
  })

  it('preserves the current-event reopen action after the event root redirects to Results', async () => {
    const fetcher = openResults('COMPLETED')
    fireEvent.click(await screen.findByRole('button', { name: 'Reopen judging' }))
    const dialog = within(screen.getByRole('dialog', { name: 'Reopen judging' }))
    expect(dialog.getByText(/Submitted evaluations stay final/)).toBeDefined()
    fireEvent.click(dialog.getByRole('button', { name: 'Reopen judging' }))
    await screen.findByText(eventPaths(competitionId).controlRoom)
    expect(fetcher).toHaveBeenCalledWith('/api/organizer/presentation/lifecycle', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ action: 'reopen' }),
    }))
  })

  it('opens the requested past event and links to its read-only records', async () => {
    const fetcher = openResults('COMPLETED', { isPast: true })
    expect(await screen.findByRole('heading', { name: 'FieldSense, Inc.' })).toBeDefined()
    expect(fetcher).toHaveBeenCalledWith(`/api/results/${competitionId}`, expect.any(Object))
    expect(fetcher).not.toHaveBeenCalledWith('/api/organizer/presentation', expect.any(Object))

    const eventTabs = screen.getByRole('navigation', { name: 'Event workspace' })
    const paths = eventPaths(competitionId)
    for (const [name, path] of [
      ['Results', paths.results], ['Teams', paths.teams], ['Judges', paths.judges], ['Criteria', paths.criteria],
    ] as const) {
      expect(within(eventTabs).getByRole('link', { name }).getAttribute('href')).toBe(path)
    }
    expect(within(eventTabs).getByRole('link', { name: 'Results' }).getAttribute('aria-current')).toBe('page')
    expect(within(eventTabs).queryByRole('link', { name: 'Control room' })).toBeNull()
    expect(screen.getByText('Read only')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Reopen judging' })).toBeNull()
    expect(within(screen.getByRole('main')).queryByRole('navigation')).toBeNull()
  })

  it('redirects legacy results to the current event without archive navigation', async () => {
    const fetcher = openResults('COMPLETED', { legacy: true })
    expect(await screen.findByRole('heading', { name: 'Final results' })).toBeDefined()
    expect(screen.getByLabelText('Current path').textContent).toBe(eventPaths(competitionId).results)
    expect(fetcher).toHaveBeenCalledWith(`/api/results/${competitionId}`, expect.any(Object))
    expect(screen.queryByRole('navigation', { name: 'Past event' })).toBeNull()
    expect(screen.queryByRole('note')).toBeNull()
  })

  it('puts every team placed 1st to 3rd on the podium, ties included, and lists full standings in order', async () => {
    openResults('COMPLETED')
    expect(await screen.findByRole('heading', { name: 'Final results' })).toBeDefined()
    expect(screen.getByText('All 12 ballots counted. Ranked by total score. Ties share a rank.')).toBeDefined()
    const podium = within(screen.getByRole('list', { name: 'Podium' }))
    expect(podium.getAllByRole('heading').map(element => element.textContent)).toEqual([
      'FieldSense, Inc.', 'Stitchline', 'Rentwise', 'Brightwire',
    ])
    expect(podium.getAllByText('2nd · tied')).toHaveLength(2)
    expect(podium.getByText('3rd')).toBeDefined()
    expect(podium.getByText('132', { exact: false }).textContent).toBe('132 / 165')
    expect(screen.getByText('Per-judge totals out of 55')).toBeDefined()

    const table = within(screen.getByRole('table', { name: 'Full standings' }))
    expect(table.getAllByRole('columnheader').map(element => element.textContent)).toEqual([
      'Rank', 'Team', 'AR', 'BC', 'NM', 'Total', 'Avg / judge',
    ])
    for (const judge of panel) expect(table.getByRole('columnheader', { name: judge.name }).title).toBe(judge.name)
    expect(screen.getByRole('button', { name: 'Export CSV' })).toBeDefined()
    const rows = table.getAllByRole('row').slice(1)
    expect(rows.map(row => within(row).getByRole('rowheader').textContent)).toEqual([
      'FieldSense, Inc.Pitch 03', 'StitchlinePitch 11', 'RentwisePitch 10', 'BrightwirePitch 17',
    ])
    expect(table.getAllByText('tied')).toHaveLength(2)
    const scores = rows.map(row => within(row).getAllByRole('cell').slice(1).map(cell => cell.textContent))
    expect(scores[0]).toEqual(['43', '45', '44', '132', '44.0'])
    const csvRows = resultsCsv(final).trimEnd().split('\r\n').slice(1)
    expect(csvRows).toHaveLength(rows.length)
    expect(csvRows.map(row => row.split(',').slice(-6, -1).map(cell => cell.replaceAll('"', '')))).toEqual(scores)

    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    fireEvent.click(screen.getByRole('button', { name: 'Print' }))
    expect(print).toHaveBeenCalledOnce()
  })

  it('shows seven named judge totals, the average column and CSV average', () => {
    const expanded = Array.from({ length: 7 }, (_, index) => ({
      id: 'judge-' + index, name: `Panelist ${index + 1}`, seat: index + 1,
    }))
    const result: Results = {
      ...final, panel: expanded, maximum: 385,
      teams: [{
        ...final.teams[0]!, total: 303, average: 43.3, percentage: 303 / 385 * 100,
        judgeTotals: expanded.map((judge, index) => ({ judgeId: judge.id, total: 40 + index + Number(index > 4) })),
      }],
    }
    render(<FinalResults results={result} />)
    const table = within(screen.getByRole('table', { name: 'Full standings' }))
    for (const judge of expanded) expect(table.getByRole('columnheader', { name: judge.name }).title).toBe(judge.name)
    expect(table.getByRole('columnheader', { name: 'Avg / judge' })).toBeDefined()
    const cells = table.getAllByRole('cell')
    expect(cells.slice(1, 8).map(cell => cell.textContent)).toEqual(['40', '41', '42', '43', '44', '46', '47'])
    expect(cells[9]?.textContent).toBe('43.3')
    expect(screen.getByText('43.3 average per judge')).toBeDefined()
    expect(resultsCsv(result).split('\r\n')[0]).toContain('"Total","Avg / judge","Percentage"')
  })

  it('escapes commas, quotes and multiline fields and protects formula-like cells', () => {
    const team = final.teams[0]!
    expect(resultsCsv({ ...final, teams: [team] })).toContain(
      '1,3,"FieldSense, Inc.","A ""field"" monitor",43,45,44,132,"44.0","80.0"\r\n',
    )
    expect(resultsCsv({
      ...final,
      teams: [{ ...team, name: '  =2+2', project: 'Line one\nLine two' }],
    })).toContain(`1,3,"'  =2+2","Line one\nLine two",`)
    expect(resultsCsvFilename(final.name)).toBe('Launchpad-26-results.csv')
  })
})
