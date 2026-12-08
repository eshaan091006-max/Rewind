/** Easter eggs: what the last few keys typed (outside text boxes) spell. */

export type Egg = 'rewind' | 'konami' | 'slp'

const WORDS: [Egg, string[]][] = [
  ['konami', ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']],
  ['rewind', [...'rewind']],
  ['slp', [...'slp']],
]
export const KEEP = 10

/** The egg the recent keys end with, if any. Keys are KeyboardEvent.key values, any case. */
export function matchEgg(recent: string[]): Egg | null {
  const keys = recent.map(k => k.toLowerCase())
  for (const [egg, seq] of WORDS) {
    if (keys.length >= seq.length && seq.every((k, i) => keys[keys.length - seq.length + i] === k)) return egg
  }
  return null
}
