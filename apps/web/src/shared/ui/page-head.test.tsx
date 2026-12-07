// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Button } from './button'
import { PageHead } from './page-head'

afterEach(cleanup)

describe('PageHead', () => {
  it('renders the title, help and action', () => {
    render(<PageHead title="Teams" help="Manage teams and their pitch order."
      action={<Button type="button">Add team</Button>} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Teams' })).toBeDefined()
    expect(screen.getByText('Manage teams and their pitch order.')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Add team' })).toBeDefined()
  })

  it('supports a title without an action or help', () => {
    render(<PageHead title="Results" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Results' })).toBeDefined()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
