/** When the intro plays and its timeline (Intro.tsx, intro.css). */

export type Phase = 'power' | 'snow' | 'logo' | 'out' | 'done'
// When each phase starts, in ms. The CSS in intro.css is timed to the same marks.
export const TIMELINE: [Phase, number][] = [['power', 0], ['snow', 450], ['logo', 1650], ['out', 3150], ['done', 3700]]
export const OUT_MS = 550
export const SEEN = 'rewind-intro-seen'
export const REPLAY = 'rewind-intro'

export function shouldPlay({ path, level, reduced, seen, canObserve }:
  { path: string; level: number; reduced: boolean; seen: boolean; canObserve: boolean }): boolean {
  // canObserve: real browsers only (test environments and very old browsers skip it).
  return path === '/' && level > 0 && !reduced && !seen && canObserve
}
