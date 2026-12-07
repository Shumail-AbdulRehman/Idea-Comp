// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CriteriaView, Criterion } from '@pitchrank/contracts/criteria'
import { CriteriaPage } from './criteria'

const eventId = '7dfc91c4-39a1-46c9-98e2-15dadf6bf598'
const endpoint = '/api/organizer/criteria/' + eventId
const csrfToken = 'test-csrf-token'
const fixture = Array.from({ length: 10 }, (_, index): Criterion => ({
  id: '4466c3f6-b84a-4d2a-a89b-' + String(index + 1).padStart(12, '0'),
  name: ['Problem and market', 'Buyer profile', 'Value proposition', 'Revenue model', 'Competitive advantage',
    'Customer acquisition', 'Market size', 'Innovation', 'Pitch delivery', 'Q&A'][index]!,
  description: 'What the judges look for in criterion ' + (index + 1),
  displayOrder: index + 1,
  maxPoints: index === 8 ? 10 : 5,
}))

function view(criteria: Criterion[] = fixture, editable: CriteriaView['editable'] = 'full'): CriteriaView {
  const status = { full: 'SETUP', wording: 'JUDGING', none: 'COMPLETED' } as const
  return {
    eventId, status: status[editable], editable,
    criteria: criteria.map((criterion, index) => ({ ...criterion, displayOrder: index + 1 })),
    maximumPerJudge: criteria.reduce((sum, criterion) => sum + criterion.maxPoints, 0),
  }
}

const http = vi.fn<typeof fetch>()
let client: QueryClient

function respond(initial: CriteriaView, response: CriteriaView = initial) {
  http.mockImplementation(async (_path, options) => Response.json(options?.method ? response : initial))
}

function expectWrite(path: string, method: string, body?: unknown) {
  expect(http).toHaveBeenCalledWith(path, expect.objectContaining({
    method,
    headers: expect.objectContaining({ 'X-CSRF-Token': csrfToken }),
    body: body === undefined ? undefined : JSON.stringify(body),
  }))
}

async function openPage() {
  render(<QueryClientProvider client={client}><CriteriaPage eventId={eventId} csrfToken={csrfToken} /></QueryClientProvider>)
  await screen.findByRole('heading', { name: 'Criteria' })
}

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  vi.stubGlobal('fetch', http)
  if (!HTMLDialogElement.prototype.showModal) {
    Object.defineProperties(HTMLDialogElement.prototype, {
      showModal: { configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') } },
      close: { configurable: true, value(this: HTMLDialogElement) {
        this.removeAttribute('open')
        this.dispatchEvent(new Event('close'))
      } },
    })
  }
})

afterEach(() => {
  cleanup()
  client.clear()
  http.mockReset()
  vi.unstubAllGlobals()
})

describe('criteria editor', () => {
  it('displays the maximum and sends the full swapped order when a row moves', async () => {
    const reordered = [fixture[1]!, fixture[0]!, ...fixture.slice(2)]
    respond(view(), view(reordered))
    await openPage()

    expect(screen.getByText('10 criteria. Each judge gives up to 55 points per team.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Buyer profile' }))
    const drawer = within(screen.getByRole('dialog', { name: 'Edit Buyer profile' }))
    fireEvent.click(drawer.getByRole('button', { name: 'Move up' }))
    await waitFor(() => expect(drawer.getByRole('button', { name: 'Move up' })).toBeDisabled())
    expect(screen.getByRole('list', { name: 'Scorecard criteria' }).firstElementChild).toHaveTextContent('Buyer profile')
    expectWrite(endpoint + '/order', 'PUT', { criterionIds: reordered.map(criterion => criterion.id) })
  })

  it('renders seven scale chips for a seven-point criterion', async () => {
    respond(view([{ ...fixture[0]!, maxPoints: 7 }]))
    await openPage()
    const scale = screen.getByRole('group', { name: 'Scored 1 to 7' })
    expect(Array.from(scale.children).map(chip => chip.textContent)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
  })

  it('saves the selected highest score and refreshes the maximum', async () => {
    const edited = { ...fixture[0]!, maxPoints: 10 }
    respond(view(), view([edited, ...fixture.slice(1)]))
    await openPage()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Problem and market' }))
    const form = screen.getByRole('form', { name: 'Edit Problem and market' })
    const score = within(form).getByRole('combobox', { name: 'Highest score' })

    expect(within(score).getAllByRole('option').map(option => option.textContent)).toEqual(
      ['2', '3', '4', '5', '6', '7', '8', '9', '10'],
    )
    fireEvent.change(score, { target: { value: '10' } })
    expect(form).toHaveTextContent('Judges pick a whole number from 1 to 10.')
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('10 criteria. Each judge gives up to 60 points per team.')).toBeInTheDocument()
    expectWrite(endpoint + '/' + edited.id, 'PATCH', {
      name: edited.name, description: edited.description, maxPoints: 10,
    })
  })

  it('opens the add drawer and uses the saved criterion in the list', async () => {
    const added = { ...fixture[0]!, id: '4466c3f6-b84a-4d2a-a89b-000000000020', name: 'Evidence', description: null }
    respond(view(), view([...fixture, added]))
    await openPage()
    fireEvent.click(screen.getByRole('button', { name: 'Add criterion' }))
    const form = within(screen.getByRole('dialog', { name: 'Add criterion' })).getByRole('form', { name: 'New criterion' })
    const name = within(form).getByRole('textbox', { name: 'Name' })

    expect(name).toHaveFocus()
    expect(within(form).getByRole('combobox')).toHaveValue('5')
    fireEvent.change(name, { target: { value: added.name } })
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('button', { name: 'Edit Evidence' })).toBeEnabled()
    expectWrite(endpoint, 'POST', { name: added.name, description: null, maxPoints: 5 })
  })

  it('offers one Add criterion action in the empty Setup scorecard', async () => {
    respond(view([]))
    await openPage()

    expect(screen.getAllByRole('heading', { level: 1 }).map(heading => heading.textContent)).toEqual(['Criteria'])
    const empty = screen.getByRole('region', { name: 'No criteria yet' })
    const add = within(empty).getByRole('button', { name: 'Add criterion' })
    expect(screen.getAllByRole('button', { name: 'Add criterion' })).toEqual([add])
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    add.focus()
    fireEvent.click(add)
    expect(screen.getByRole('form', { name: 'New criterion' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('button', { name: 'Add criterion' })).toHaveFocus()
  })

  it('asks for confirmation before deleting a named criterion', async () => {
    respond(view(), view(fixture.slice(1)))
    await openPage()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Problem and market' }))
    const remove = within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove' })

    fireEvent.click(remove)
    const dialog = screen.getByRole('dialog', { name: 'Remove Problem and market?' })
    expect(http).toHaveBeenCalledTimes(1)

    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove criterion' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.queryByText('Problem and market')).not.toBeInTheDocument()
    expectWrite(endpoint + '/' + fixture[0]!.id, 'DELETE')
  })

  it('allows wording edits during judging without sending a point value', async () => {
    const edited = { ...fixture[0]!, name: 'Problem and customer' }
    respond(view(fixture, 'wording'), view([edited, ...fixture.slice(1)], 'wording'))
    await openPage()
    expect(screen.getAllByText(/Order and scale are locked/)).toHaveLength(1)
    expect(screen.getAllByRole('button')).toEqual(screen.getAllByRole('button', { name: /^Edit wording of / }))

    fireEvent.click(screen.getByRole('button', { name: 'Edit wording of Problem and market' }))
    const form = screen.getByRole('form')
    expect(within(form).queryByRole('combobox')).not.toBeInTheDocument()
    expect(within(form).queryByRole('button', { name: /Move/ })).not.toBeInTheDocument()
    fireEvent.change(within(form).getByRole('textbox', { name: 'Name' }), { target: { value: edited.name } })
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('button', { name: 'Edit wording of Problem and customer' })).toBeEnabled()
    expectWrite(endpoint + '/' + edited.id, 'PATCH', { name: edited.name, description: edited.description })
  })

  it('keeps completed criteria visible without actions', async () => {
    respond(view(fixture, 'none'))
    await openPage()
    expect(screen.getAllByRole('listitem')).toHaveLength(10)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows a write error beside the editor and preserves the draft', async () => {
    http.mockImplementation(async (_path, options) => options?.method
      ? Response.json({ error: { code: 'CONCURRENT_UPDATE', message: 'Reload and try again.' } }, { status: 409 })
      : Response.json(view()))
    await openPage()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Problem and market' }))
    const name = screen.getByRole('textbox', { name: 'Name' })
    fireEvent.change(name, { target: { value: 'Unsaved change' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    const alert = await within(screen.getByRole('form')).findByRole('alert')
    expect(alert).toHaveTextContent('Reload and try again.')
    expect(name).toHaveValue('Unsaved change')
  })
})
