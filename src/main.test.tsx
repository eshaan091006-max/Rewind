import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('routes', () => {
  it.each(['/', '/how-it-works', '/security', '/compare', '/pricing', '/download', '/survey', '/privacy', '/terms'])('renders %s inside the layout', path => {
    renderAt(path)
    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(screen.getByText(/St\. Xavier's College/)).toBeInTheDocument()
  })

  it('shows a 404 with a link home for unknown paths', () => {
    renderAt('/nope')
    expect(within(screen.getByRole('main')).getByRole('link', { name: /home/i })).toHaveAttribute('href', '/')
  })
})
