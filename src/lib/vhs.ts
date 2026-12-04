import { useEffect, useState } from 'react'

/** How hard the VHS effects hit: 0 off, 1 low, 2 mid (default), 3 max. Set by the tracking knob,
 * kept in localStorage, mirrored on <html data-vhs> so CSS can follow it, and broadcast so the
 * canvases can follow it too. Reduced motion starts at 0. */
export const LEVELS = ['Off', 'Low', 'Mid', 'Max'] as const
const KEY = 'rewind-vhs'
const EVENT = 'rewind-vhs'

export function vhsLevel(): number {
  const set = document.documentElement.dataset.vhs
  if (set !== undefined) return Number(set)
  let stored: string | null = null
  try { stored = localStorage.getItem(KEY) } catch { /* private mode */ }
  const level = stored !== null && /^[0-3]$/.test(stored) ? Number(stored)
    : window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2
  document.documentElement.dataset.vhs = String(level)
  document.documentElement.classList.toggle('vhs-opt-in', stored !== null && level > 0)
  return level
}

export function setVhsLevel(level: number) {
  document.documentElement.dataset.vhs = String(level)
  document.documentElement.classList.toggle('vhs-opt-in', level > 0)
  try { localStorage.setItem(KEY, String(level)) } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: level }))
}

export function useVhs(): number {
  const [level, setLevel] = useState(() => (typeof document === 'undefined' ? 2 : vhsLevel()))
  useEffect(() => {
    const on = (e: Event) => setLevel((e as CustomEvent<number>).detail)
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return level
}
