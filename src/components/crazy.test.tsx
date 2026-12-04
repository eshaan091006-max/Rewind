import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { findMoment, MOMENTS } from '../lib/demo'
import { HeroDemo } from './HeroDemo'
import { Redactor } from './Redactor'
import { TrackingKnob } from './TrackingKnob'

describe('findMoment', () => {
  it('matches what people would type, by meaning words not exact titles', () => {
    expect(findMoment('deploying my website')?.id).toBe('deploy')
    expect(findMoment('the games in my library')?.id).toBe('games')
    expect(findMoment('my GITHUB profile')?.id).toBe('github')
    expect(findMoment('importing the repo')?.id).toBe('vercel')
  })

  it('returns nothing for queries the demo tape cannot answer', () => {
    expect(findMoment('my tax return')).toBeNull()
    expect(findMoment('   ')).toBeNull()
  })

  it('every moment has a real screenshot and a caption', () => {
    for (const m of MOMENTS) {
      expect(m.src).toMatch(/^\/screens\/.+\.webp$/)
      expect(m.caption.length).toBeGreaterThan(10)
    }
  })
})

describe('HeroDemo', () => {
  it('rewinds to the matching moment when you search', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><HeroDemo autoplay={false} /></MemoryRouter>)
    const box = screen.getByRole('searchbox', { name: /describe what you saw/i })
    await user.clear(box)
    await user.type(box, 'when I deployed the site{Enter}')
    expect(await screen.findByRole('status')).toHaveTextContent(/Vercel/)
  })

  it('says so when nothing on the demo tape matches', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><HeroDemo autoplay={false} /></MemoryRouter>)
    const box = screen.getByRole('searchbox', { name: /describe what you saw/i })
    await user.clear(box)
    await user.type(box, 'my tax return{Enter}')
    expect(await screen.findByRole('status')).toHaveTextContent(/nothing on the demo tape/i)
  })

  it('offers example searches as buttons', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><HeroDemo autoplay={false} /></MemoryRouter>)
    await user.click(screen.getByRole('button', { name: 'the games in my library' }))
    expect(await screen.findByRole('status')).toHaveTextContent(/Deadlock/)
  })
})

describe('TrackingKnob', () => {
  afterEach(() => {
    delete document.documentElement.dataset.vhs
    localStorage.clear()
  })

  it('turns the VHS effects through off, low, mid and max, and remembers it', () => {
    render(<TrackingKnob />)
    const knob = screen.getByRole('button', { name: /vhs effects/i })
    const start = document.documentElement.dataset.vhs
    fireEvent.click(knob)
    expect(document.documentElement.dataset.vhs).not.toBe(start)
    for (let i = 0; i < 3; i++) fireEvent.click(knob)
    expect(document.documentElement.dataset.vhs).toBe(start)
    act(() => fireEvent.click(knob))
    expect(localStorage.getItem('rewind-vhs')).toBe(document.documentElement.dataset.vhs)
  })
})

describe('Redactor', () => {
  it('shows secrets blacked out, and what actually reaches the disk', async () => {
    const user = userEvent.setup()
    render(<Redactor />)
    expect(screen.getAllByText('[otp]').length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: /what reaches the disk/i }))
    expect(screen.getByText(/encrypted/i)).toBeInTheDocument()
    expect(screen.queryByText(/482913/)).toBeNull()
  })
})
