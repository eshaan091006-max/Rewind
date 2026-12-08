import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

/** True when motion should be calm: the system asks for reduced motion, unless the visitor has
 * turned the tracking knob up themselves (an explicit choice wins over the system default), or
 * the knob is set to off. */
export const reducedMotion = () => {
  if (typeof window === 'undefined') return false
  let knob: string | null = null
  try { knob = localStorage.getItem('rewind-vhs') } catch { /* private mode */ }
  if (knob === '0') return true
  if (knob !== null && /^[1-3]$/.test(knob)) return false
  return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** Adds `in` to every `.reveal` under the returned ref as it scrolls into view. Without
 * IntersectionObserver (old browsers, tests) or with reduced motion, everything is shown at once. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const items = [...root.querySelectorAll<HTMLElement>('.reveal')]
    if (typeof IntersectionObserver === 'undefined' || reducedMotion()) {
      items.forEach(el => el.classList.add('in'))
      return
    }
    root.classList.add('reveal-ready')
    const io = new IntersectionObserver(
      entries =>
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -12% 0px' },
    )
    items.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
  return ref
}

/** True once the element has been on screen (immediately where that can't be observed). */
export function useSeen<T extends HTMLElement>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined' || reducedMotion())
  useEffect(() => {
    if (seen || !ref.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.4 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen]
}

/** Whether a media query matches right now, following changes (false where matchMedia is missing). */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    cb => {
      const m = window.matchMedia?.(query)
      m?.addEventListener?.('change', cb)
      return () => m?.removeEventListener?.('change', cb)
    },
    () => !!window.matchMedia?.(query).matches,
    () => false,
  )
}
