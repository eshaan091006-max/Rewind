import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Intro } from './Intro'
import { shouldPlay } from '../lib/intro'

const base = { path: '/', level: 2, reduced: false, seen: false, canObserve: true }

describe('shouldPlay', () => {
  it('plays on a first visit to the home page', () => {
    expect(shouldPlay(base)).toBe(true)
  })

  it('stays out of the way everywhere else', () => {
    expect(shouldPlay({ ...base, path: '/pricing' })).toBe(false)   // landed on another page
    expect(shouldPlay({ ...base, seen: true })).toBe(false)         // already seen this visit
    expect(shouldPlay({ ...base, level: 0 })).toBe(false)           // tracking knob off
    expect(shouldPlay({ ...base, reduced: true })).toBe(false)      // reduced motion
    expect(shouldPlay({ ...base, canObserve: false })).toBe(false)  // tests, very old browsers
  })
})

describe('Intro', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    sessionStorage.clear()
    document.documentElement.className = ''
  })

  it('locks scrolling while it plays and gets out of the way when skipped', () => {
    vi.useFakeTimers()
    vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
    render(<Intro path="/" />)
    expect(document.documentElement).toHaveClass('intro-lock', 'intro-on')
    fireEvent.click(screen.getByRole('button', { name: /skip/i }))
    act(() => { vi.advanceTimersByTime(1000) })
    expect(screen.queryByRole('button', { name: /skip/i })).toBeNull()
    expect(document.documentElement).not.toHaveClass('intro-lock')
    expect(sessionStorage.getItem('rewind-intro-seen')).toBe('1')
  })

  it('runs to the end by itself', () => {
    vi.useFakeTimers()
    vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
    render(<Intro path="/" />)
    act(() => { vi.advanceTimersByTime(5000) })
    expect(screen.queryByRole('button', { name: /skip/i })).toBeNull()
  })
})
