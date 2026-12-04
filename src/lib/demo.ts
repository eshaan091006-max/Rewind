/** The demo tape behind the hero: real screenshots of Rewind running on our own PC, searching our
 * own history. Matching is a toy version of Rewind's search: any word that means the same thing
 * counts, so "deploying my website" finds the Vercel deploy. */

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
    id: 'deploy', src: '/screens/real-deploy.webp', when: '22:53:36', day: 'FRI 04 DEC',
    alt: "Rewind finding the moment the Rewind website was being deployed on Vercel, after a search for 'deploying my website'",
    caption: 'Vercel, deploying this website. One browser tab was blacked out before saving',
    words: ['deploy', 'deploying', 'deployed', 'deployment', 'website', 'site', 'vercel', 'launch', 'hosting', 'publish', 'build'],
  },
  {
    id: 'games', src: '/screens/real-games.webp', when: '22:52:06', day: 'FRI 04 DEC',
    alt: "Rewind finding a Steam library page for Deadlock, after a search for 'the games in my library'",
    caption: 'Steam library: Deadlock, 66 hours played',
    words: ['game', 'games', 'gaming', 'steam', 'library', 'deadlock', 'play', 'played', 'playing', 'hours'],
  },
  {
    id: 'chat', src: '/screens/real-chat.webp', when: '22:53:16', day: 'FRI 04 DEC',
    alt: "Rewind finding a Claude chat about pushing the website to GitHub, after a search for 'the github repo for the website'",
    caption: 'A Claude chat about pushing this website to GitHub, five things blacked out',
    words: ['github', 'repo', 'repository', 'push', 'pushed', 'claude', 'chat', 'ai', 'conversation', 'code'],
  },
]

export const EXAMPLES = ['deploying my website', 'the games in my library', 'the github repo']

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
