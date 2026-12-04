// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Badge } from './badge'
import { Button } from './button'
import { Panel } from './panel'
import { Segmented } from './segmented'
import { Toast } from './toast'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('Button', () => {
  it.each([
    ['primary', 'primary'],
    ['live', 'live'],
    ['danger', 'danger'],
    ['secondary', 'secondary'],
    ['quiet', 'quiet'],
    ['ghost-on-dark', 'ghost-on-dark'],
    ['stage', 'live'],
  ] as const)('renders the %s variant as %s', (variant, style) => {
    render(<Button variant={variant}>Continue</Button>)
    const button = screen.getByRole('button', { name: 'Continue' })
    expect(button.classList.contains(`pr-button-${style}`)).toBe(true)
    expect(button.classList.contains('pr-button-default')).toBe(true)
  })

  it('styles the existing child instead of wrapping it in a button', () => {
    render(<Button asChild size="large" className="test-action"><a href="/judge">Go to desk</a></Button>)
    const link = screen.getByRole('link', { name: 'Go to desk' })
    expect(link.getAttribute('href')).toBe('/judge')
    expect([...link.classList]).toEqual(expect.arrayContaining(['pr-button-primary', 'pr-button-large', 'test-action']))
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('Badge', () => {
  it.each([
    ['neutral', 'neutral'],
    ['ok', 'ok'],
    ['warn', 'warn'],
    ['live', 'live'],
    ['good', 'ok'],
    ['draft', 'warn'],
    ['stage', 'stage'],
  ] as const)('renders the %s tone as %s with an optional decorative dot', (tone, style) => {
    const { rerender } = render(<Badge tone={tone} dot>Status text</Badge>)
    const badge = screen.getByText('Status text')
    expect(badge.classList.contains(`pr-badge-${style}`)).toBe(true)
    expect(badge.querySelector('.pr-dot')?.getAttribute('aria-hidden')).toBe('true')
    rerender(<Badge tone={tone}>Status text</Badge>)
    expect(badge.querySelector('.pr-dot')).toBeNull()
  })
})

describe('Panel', () => {
  it('provides an accessible heading and keeps the header action and body available', () => {
    render(<Panel heading="Your recent ballots" action={<a href="/judge/teams?filter=scored">All ballots</a>}>
      <p>First ballot</p>
    </Panel>)
    const panel = within(screen.getByRole('region', { name: 'Your recent ballots' }))
    expect(panel.getByRole('heading', { level: 2 }).textContent).toBe('Your recent ballots')
    expect(panel.getByRole('link', { name: 'All ballots' })).toBeDefined()
    expect(panel.getByText('First ballot')).toBeDefined()
  })
})

describe('Segmented', () => {
  it('reports the pressed option and reflects the resulting controlled value', () => {
    const onChange = vi.fn()
    const options = [{ value: 'all', label: 'All' }, { value: 'scored', label: 'Scored' }] as const
    function Filter() {
      const [value, setValue] = useState<'all' | 'scored'>('all')
      return <Segmented label="Ballot filter" options={options} value={value} onChange={next => {
        onChange(next)
        setValue(next)
      }} />
    }
    render(<Filter />)
    const group = within(screen.getByRole('group', { name: 'Ballot filter' }))
    expect(group.getByRole('button', { name: 'All', pressed: true })).toBeDefined()
    fireEvent.click(group.getByRole('button', { name: 'Scored', pressed: false }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith('scored')
    expect(group.getByRole('button', { name: 'Scored', pressed: true })).toBeDefined()
    expect(group.getByRole('button', { name: 'All', pressed: false })).toBeDefined()
  })
})

describe('Toast', () => {
  it('announces the message, animates out, and dismisses after three seconds', () => {
    vi.useFakeTimers()
    const onDismiss = vi.fn()
    render(<Toast message="Ballot submitted" onDismiss={onDismiss} />)
    expect(screen.getByRole('status').textContent).toBe('Ballot submitted')
    act(() => vi.advanceTimersByTime(2_800))
    expect(screen.getByRole('status').getAttribute('data-leaving')).toBe('true')
    act(() => vi.advanceTimersByTime(200))
    expect(screen.queryByRole('status')).toBeNull()
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('starts a fresh lifetime for a replacement message', () => {
    vi.useFakeTimers()
    const onDismiss = vi.fn()
    const { rerender } = render(<Toast message="Launch Lab is on stage" onDismiss={onDismiss} />)
    act(() => vi.advanceTimersByTime(2_000))
    rerender(<Toast message="Civic Desk is on stage" onDismiss={onDismiss} />)
    act(() => vi.advanceTimersByTime(1_000))
    expect(screen.getByRole('status').textContent).toBe('Civic Desk is on stage')
    expect(onDismiss).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(2_000))
    expect(screen.queryByRole('status')).toBeNull()
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
