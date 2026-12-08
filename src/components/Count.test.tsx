import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Count } from './Count'

// An IntersectionObserver that says "in view" as soon as it is asked.
class SeenAtOnce {
  constructor(private cb: IntersectionObserverCallback) {}
  observe() { this.cb([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver) }
  disconnect() {}
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', SeenAtOnce)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('keeps the real figure in the page text while it counts, for readers and search engines', () => {
  vi.stubGlobal('requestAnimationFrame', () => 0)
  const { container } = render(<Count text="96.3%" />)
  expect(container.textContent).toContain('96.3%')
})

it('lands on the real figure even when animation frames never come (a background tab)', () => {
  vi.stubGlobal('requestAnimationFrame', () => 0)
  vi.stubGlobal('cancelAnimationFrame', () => {})
  const { container } = render(<Count text="96.3%" ms={1000} />)
  act(() => { vi.advanceTimersByTime(1100) })
  expect(container.querySelector('[aria-hidden="true"]')).toBeNull()
  expect(container.textContent).toBe('96.3%')
})
