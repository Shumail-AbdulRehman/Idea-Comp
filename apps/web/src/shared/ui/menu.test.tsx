// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Menu } from './menu'

afterEach(cleanup)

it('opens at the first item, traverses by arrow and restores focus on Escape', () => {
  render(<Menu trigger="Actions" items={[
    { id: 'edit', label: 'Edit', onSelect: vi.fn() },
    { id: 'delete', label: 'Delete', onSelect: vi.fn(), disabledReason: 'Has submitted ballots' },
  ]} />)
  const trigger = screen.getByRole('button', { name: 'Actions' })
  fireEvent.click(trigger)
  const edit = screen.getByRole('menuitem', { name: 'Edit' })
  const remove = screen.getByRole('menuitem', { name: 'Delete', description: 'Has submitted ballots' })
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(document.activeElement).toBe(edit)
  fireEvent.keyDown(edit, { key: 'ArrowDown' })
  expect(document.activeElement).toBe(remove)
  fireEvent.keyDown(remove, { key: 'Escape' })
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

it('keeps a disabled action visible and closes on selection or outside pointer', () => {
  const select = vi.fn()
  const remove = vi.fn()
  render(<Menu trigger="Actions" items={[
    { id: 'edit', label: 'Edit', onSelect: select },
    { id: 'delete', label: 'Delete', onSelect: remove, disabledReason: 'Has submitted ballots' },
  ]} />)
  const trigger = screen.getByRole('button', { name: 'Actions' })
  fireEvent.click(trigger)
  fireEvent.click(screen.getByText('Has submitted ballots'))
  expect(remove).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('menuitem', { name: 'Edit' }))
  expect(select).toHaveBeenCalledTimes(1)
  expect(document.activeElement).toBe(trigger)
  fireEvent.click(trigger)
  fireEvent.pointerDown(document.body)
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})
