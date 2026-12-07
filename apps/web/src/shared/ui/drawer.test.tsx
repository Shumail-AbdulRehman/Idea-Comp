// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { Drawer } from './drawer'

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.open = false } },
  })
})

afterEach(() => {
  cleanup()
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
})

it('opens modally and returns focus on Close and Escape', () => {
  function Example() {
    const [open, setOpen] = useState(false)
    return <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Drawer title="Team details" open={open} onClose={() => setOpen(false)}>Details</Drawer>
    </>
  }
  render(<Example />)
  const launch = screen.getByRole('button', { name: 'Open' })
  launch.focus()
  fireEvent.click(launch)
  const dialog = screen.getByRole('dialog', { name: 'Team details' }) as HTMLDialogElement
  expect(dialog.open).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(dialog.open).toBe(false)
  expect(document.activeElement).toBe(launch)
  fireEvent.click(launch)
  fireEvent(dialog, new Event('cancel', { cancelable: true }))
  expect(dialog.open).toBe(false)
  expect(document.activeElement).toBe(launch)
})
