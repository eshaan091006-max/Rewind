import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../App'
import { CHANGELOG, FAQ, NUMBERS, RELEASE } from '../content'

const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)

describe('FAQ page', () => {
  it('lists every question and filters them as you type', async () => {
    at('/faq')
    expect(document.querySelectorAll('.faq-tape details')).toHaveLength(FAQ.length)
    await userEvent.type(screen.getByRole('searchbox', { name: /search the questions/i }), 'disk space')
    const shown = [...document.querySelectorAll('.faq-tape summary')].map(s => s.textContent)
    expect(shown.some(q => q?.includes('How much disk space does it use?'))).toBe(true)
    expect(shown.some(q => q?.includes('How do I uninstall it?'))).toBe(false)
  })

  it('opens already searched from a shared link, with the matching words highlighted', () => {
    at('/faq?q=uninstall')
    expect(screen.getByRole('searchbox', { name: /search the questions/i })).toHaveValue('uninstall')
    expect(document.querySelectorAll('.faq-tape details')).toHaveLength(1)
    expect([...document.querySelectorAll('.faq-tape mark')].map(m => m.textContent?.toLowerCase())).toContain('uninstall')
  })
})

describe('Download page', () => {
  it('shows the release checksum, a way to check it, and the changelog', () => {
    at('/download')
    expect(screen.getAllByText(RELEASE.sha256, { exact: false }).length).toBeGreaterThan(0)
    expect(screen.getByText(/Check your download is the real one/)).toBeInTheDocument()
    for (const r of CHANGELOG) expect(screen.getByText(r.version)).toBeInTheDocument()
  })
})

describe('Home extras', () => {
  it('shows the measured numbers and the reel', () => {
    at('/')
    for (const n of NUMBERS) expect(screen.getByText(n.label)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /insert the tape/i })).toBeInTheDocument()
  })

  it('the reel ejects back to the start', () => {
    at('/')
    fireEvent.click(screen.getByRole('button', { name: /insert the tape/i }))
    expect(screen.getByRole('button', { name: /eject/i })).toBeInTheDocument()
  })

  it('keeps the player on screen after the tape goes in', () => {
    at('/')
    const player = document.querySelector('.reel-x video')!.closest('.reveal')!
    expect(player).toHaveClass('in')
    fireEvent.click(screen.getByRole('button', { name: /insert the tape/i }))
    expect(document.querySelector('.reel-x video')!.closest('.reveal')).toHaveClass('in')
  })
})

describe('Try it page', () => {
  it('offers a sample and your own screenshot, and says nothing is uploaded', () => {
    at('/try')
    expect(screen.getByRole('button', { name: /try our sample/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /choose a screenshot/i })).toBeInTheDocument()
    expect(screen.getByText(/nothing is uploaded/i)).toBeInTheDocument()
  })
})

describe('Sound', () => {
  it('is off until you turn it on, and remembers', () => {
    localStorage.removeItem('rewind-sound')
    at('/')
    const btn = screen.getByRole('button', { name: /sound off/i })
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(btn)
    expect(screen.getByRole('button', { name: /sound on/i })).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('rewind-sound')).toBe('1')
    localStorage.removeItem('rewind-sound')
  })
})

describe('Easter eggs', () => {
  it('typing rewind shows the OSD; typing in a text box does not', () => {
    at('/faq')
    const box = screen.getByRole('searchbox', { name: /search the questions/i })
    for (const k of 'rewind') fireEvent.keyDown(box, { key: k })
    expect(screen.queryByText('◀◀ REWINDING')).toBeNull()
    for (const k of 'rewind') fireEvent.keyDown(window, { key: k })
    expect(screen.getByText('◀◀ REWINDING')).toBeInTheDocument()
  })
})
