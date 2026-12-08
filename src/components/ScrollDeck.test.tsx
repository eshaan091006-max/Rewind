import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ScrollDeck } from './ScrollDeck'

let y = 0
beforeEach(() => {
  vi.useFakeTimers()
  y = 4000
  vi.stubGlobal('scrollY', 4000)
  vi.stubGlobal('scrollTo', (o: ScrollToOptions) => { y = o.top ?? y })
  vi.stubGlobal('requestAnimationFrame', () => 0)   // a background tab: frames never come
  vi.stubGlobal('cancelAnimationFrame', () => {})
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('rewinds the page to the top with the VCR picture, then shows PLAY, even without animation frames', () => {
  render(<MemoryRouter><ScrollDeck /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: /rewind to the top/i }))
  expect(document.querySelector('.vhs-rw.rew')).not.toBeNull()
  expect(document.documentElement.classList.contains('rewinding')).toBe(true)
  act(() => { vi.advanceTimersByTime(1800) })   // 4000 px rewinds in 1.6 s
  expect(y).toBe(0)
  expect(document.documentElement.classList.contains('rewinding')).toBe(false)
  expect(document.querySelector('.vhs-rw.play')?.textContent).toContain('PLAY')
  act(() => { vi.advanceTimersByTime(1000) })
  expect(document.querySelector('.vhs-rw')).toBeNull()
})
