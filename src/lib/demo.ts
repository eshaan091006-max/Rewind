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
    id: 'github', src: '/screens/real-github.webp', when: '22:59:06', day: 'FRI 04 DEC',
    alt: "Rewind finding a GitHub profile page, after a search for 'my github profile'",
    caption: 'My GitHub profile: 418 contributions in the last year',
    words: ['github', 'profile', 'account', 'contributions', 'repos', 'repositories', 'commits', 'page'],
  },
  {
    id: 'vercel', src: '/screens/real-vercel.webp', when: '22:51:46', day: 'FRI 04 DEC',
    alt: "Rewind finding the Vercel page that imported the Rewind repository, after a search for 'importing the rewind repo into vercel'",
    caption: 'Vercel, importing the Rewind repo. Three things were blacked out before saving',
    words: ['import', 'importing', 'imported', 'repo', 'repository', 'project', 'new', 'name', 'rewind'],
  },
]

export const EXAMPLES = ['deploying my website', 'the games in my library', 'my github profile', 'importing the repo']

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
