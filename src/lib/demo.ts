/** The demo tape behind the hero: real screenshots of the app (made-up data) and the words a
 * person might use to describe each. Matching is a toy version of Rewind's search: any word
 * that means the same thing counts, so "that python crash" finds a KeyError traceback. */

export interface Moment {
  id: string
  src: string
  alt: string
  when: string          // timecode shown on the monitor
  day: string
  caption: string
  words: string[]
}

export const MOMENTS: Moment[] = [
  {
    id: 'crash', src: '/screens/search.webp', when: '14:16:00', day: 'THU 26 NOV',
    alt: "Rewind showing a Stack Overflow page about a Python KeyError, found by searching 'that python crash'",
    caption: 'Stack Overflow: KeyError when reading a key from a JSON file',
    words: ['python', 'crash', 'crashed', 'error', 'bug', 'exception', 'traceback', 'keyerror', 'json', 'stack', 'overflow', 'code', 'broke'],
  },
  {
    id: 'buy', src: '/screens/redacted.webp', when: '19:20:00', day: 'SAT 28 NOV',
    alt: 'Rewind showing an Amazon checkout page with the card number blacked out, found by searching for something to buy',
    caption: 'Amazon checkout, a wireless mouse, card number blacked out',
    words: ['buy', 'bought', 'wanted', 'cart', 'order', 'amazon', 'mouse', 'shopping', 'shop', 'checkout', 'purchase', 'price'],
  },
  {
    id: 'settings', src: '/screens/settings.webp', when: '09:02:00', day: 'MON 24 NOV',
    alt: 'Rewind settings: screenshot interval, text reader, apps never captured',
    caption: 'Rewind settings: apps it never captures',
    words: ['settings', 'exclude', 'excluded', 'private', 'privacy', 'never', 'capture', 'tesseract', 'interval'],
  },
  {
    id: 'welcome', src: '/screens/welcome.webp', when: '08:58:00', day: 'MON 24 NOV',
    alt: "Rewind's welcome screen explaining what it saves and that nothing leaves the laptop",
    caption: 'The first screen: what Rewind saves, and that it never leaves the laptop',
    words: ['welcome', 'first', 'start', 'started', 'install', 'installed', 'beginning', 'setup'],
  },
]

export const EXAMPLES = ['that python crash', 'something I wanted to buy', 'where I excluded apps']

export function findMoment(query: string): Moment | null {
  const words = query.toLowerCase().match(/[a-z]+/g) ?? []
  let best: Moment | null = null
  let bestScore = 0
  for (const m of MOMENTS) {
    const score = words.filter(w => m.words.some(k => k === w || (w.length >= 4 && k.startsWith(w)))).length
    if (score > bestScore) {
      best = m
      bestScore = score
    }
  }
  return best
}
