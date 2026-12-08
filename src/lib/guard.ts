/** The privacy guard's rules, ported from the app (rewind/privacy.py) for the in-browser demo.
 * Lines of OCR words in, findings out. The app also runs a trained classifier and an unread-text
 * check on the pixels; this page runs the rules only, so the app catches a little more. */

export interface Box { x0: number; y0: number; x1: number; y1: number }
export interface Word { text: string; bbox: Box }
export interface Line { words: Word[] }
export type Kind = 'card' | 'otp' | 'password' | 'token'
export interface Finding { kind: Kind; line: number; words: number[] }

export const KIND_LABEL: Record<Kind, string> = {
  card: 'Card number', otp: 'One-time code', password: 'Password', token: 'API key or token',
}

const lineText = (l: Line) => l.words.map(w => w.text).join(' ')
const clean = (w: string) => w.replace(/[.,;:)\]]+$/, '')

// OCR reads some digits as look-alike letters, mostly in fonts with dotted or slashed zeros.
const LOOKALIKES: Record<string, string> = {
  O: '0', o: '0', D: '0', Q: '0', 'ß': '0', '€': '0', '@': '0', '%': '0', '°': '0',
  I: '1', l: '1', '|': '1', '!': '1', S: '5', s: '5', B: '8', Z: '2',
}
function asDigits(word: string): string {
  const w = clean(word.replace(/[—–]/g, '-'))
  const core = w.replace(/-/g, '')
  const digits = [...core].filter(c => /\d/.test(c)).length
  if (core.length >= 3 && digits >= 0.6 * core.length) return [...w].map(c => LOOKALIKES[c] ?? c).join('')
  return w
}

export function luhnOk(digits: string): boolean {
  let total = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9 }
    total += d
  }
  return total % 10 === 0
}

const CARD_CONTEXT = /\b(card|debit|credit|visa|master ?card|rupay|amex|maestro)\b/i
const OTP_CONTEXT = /\b(otp|ot p|one[-–— ]?time|verification code|security code|auth(?:entication)? code|login code|2fa|two[-–— ]factor|passcode|confirmation code|your code)\b/i
const OTP_VALUE = /^(\d{4,8}|\d{3}[- ]\d{3})$/
const SECRET_WORD = '(?:password|passwd|pwd|passphrase|secret|token|api[_-]?key|access[_-]?key|private[_-]?key)'
const PASSWORD_LABEL = new RegExp(`^(?:pin|\\w*${SECRET_WORD}\\w*)[:=]?$`, 'i')
const INLINE_SECRET = new RegExp(`\\w*${SECRET_WORD}\\w*\\s*[:=]\\s*\\S+`, 'i')
const TOKENS = [
  /(?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{3,}/, /(?<![A-Za-z0-9])AK[I1l|]A[0-9A-Za-z]{12,}/,
  /(?<![A-Za-z0-9])gh[pousr]_[A-Za-z0-9]{6,}/, /xox[baprs]-[A-Za-z0-9-]{10,}/, /AIza[0-9A-Za-z_-]{35}/,
  /(?<![A-Za-z0-9])eyJ[\w-]{8,}/,
  /[?&#](?:[\w-]*(?:key|token|secret|password|passwd|pwd)|sig|signature|auth|code)=[^&\s]{6,}/i,
]

/** Could this word be the next piece of a token OCR split up? */
function tokenPiece(text: string): boolean {
  const t = text.replace(/^['"`]+|['"`,;)]+$/g, '')
  if (!/^[\w\-./+=]+$/.test(t)) return false
  const mixed = t !== t.toLowerCase() && t !== t[0].toUpperCase() + t.slice(1).toLowerCase()
  return /\d/.test(t) || mixed || /[_\-/+=]/.test(t)
}

function run(words: Word[], start: number, keep: (w: string) => boolean = () => true): number[] {
  const out = [start]
  for (let i = start + 1; i < words.length && keep(words[i].text); i++) out.push(i)
  return out
}

export function findCards(lines: Line[]): Finding[] {
  const found: Finding[] = []
  lines.forEach((line, li) => {
    const groups = line.words.map((w, wi) => [wi, asDigits(w.text)] as const)
      .filter(([, d]) => /^\d[\d-]*$/.test(d)).map(([wi, d]) => [wi, d.replace(/-/g, '')] as const)
    const runs: (readonly [number, string])[][] = []
    for (const g of groups) {
      const cur = runs[runs.length - 1]
      if (cur && g[0] === cur[cur.length - 1][0] + 1) cur.push(g)
      else runs.push([g])
    }
    const cardRow = CARD_CONTEXT.test(lineText(line))
    for (const r of runs) {
      let hit = false
      for (let s = 0; s < r.length && !hit; s++) {
        let digits = ''
        for (let e = s; e < r.length; e++) {
          digits += r[e][1]
          if (digits.length > 19) break
          if (digits.length >= 13 && new Set(digits).size > 1 && luhnOk(digits)) {
            found.push({ kind: 'card', line: li, words: r.slice(s, e + 1).map(x => x[0]) })
            hit = true
            break
          }
        }
      }
      if (!hit && cardRow && r.reduce((n, x) => n + x[1].length, 0) >= 8)
        found.push({ kind: 'card', line: li, words: r.map(x => x[0]) })
    }
  })
  return found
}

export function findOtps(lines: Line[]): Finding[] {
  const found: Finding[] = []
  lines.forEach((line, li) => {
    if (!OTP_CONTEXT.test(lineText(line))) return
    for (const target of [li, li + 1]) {
      const words = lines[target]?.words
      if (!words) break
      // The next line counts only when it is just the code ("Your code:" / "482913").
      if (target !== li && words.length > 2) break
      words.forEach((w, wi) => {
        if (OTP_VALUE.test(asDigits(w.text))) found.push({ kind: 'otp', line: target, words: [wi] })
      })
    }
  })
  return found
}

export function findPasswords(lines: Line[]): Finding[] {
  const found: Finding[] = []
  lines.forEach((line, li) => {
    const words = line.words
    for (let wi = 0; wi < words.length; wi++) {
      const w = words[wi].text
      if (INLINE_SECRET.test(w)) { found.push({ kind: 'password', line: li, words: run(words, wi) }); return }
      if (!PASSWORD_LABEL.test(w)) continue
      let rest = wi + 1
      let labelled = /[:=]$/.test(w)
      if (!labelled && rest < words.length && [':', '=', 'is'].includes(words[rest].text.toLowerCase())) { labelled = true; rest++ }
      if (!labelled && rest < words.length && /^["'“‘`]/.test(words[rest].text)) labelled = true
      if (labelled && rest < words.length) { found.push({ kind: 'password', line: li, words: run(words, rest) }); return }
    }
  })
  return found
}

export function findTokens(lines: Line[]): Finding[] {
  const found: Finding[] = []
  lines.forEach((line, li) => {
    const words = line.words
    for (let wi = 0; wi < words.length; wi++) {
      let start = -1
      if (TOKENS.some(p => p.test(words[wi].text))) start = wi
      else if (words[wi].text.toLowerCase() === 'bearer' && wi + 1 < words.length) start = wi + 1
      if (start < 0) continue
      found.push({ kind: 'token', line: li, words: run(words, start, tokenPiece) })
      return
    }
  })
  return found
}

/** Every finding, each word claimed once (the first rule to find it wins). */
export function findSecrets(lines: Line[]): Finding[] {
  const claimed = new Set<string>()
  const out: Finding[] = []
  // Keys before passwords: OPENAI_API_KEY=sk-… is a key, not a password.
  for (const detect of [findCards, findOtps, findTokens, findPasswords]) {
    for (const f of detect(lines)) {
      if (f.words.some(w => claimed.has(`${f.line}:${w}`))) continue
      f.words.forEach(w => claimed.add(`${f.line}:${w}`))
      out.push(f)
    }
  }
  return out
}

/** The box to black out for a finding: its words joined, padded a little. */
export function findingBox(lines: Line[], f: Finding, pad = 3): Box {
  const bs = f.words.map(i => lines[f.line].words[i].bbox)
  return {
    x0: Math.min(...bs.map(b => b.x0)) - pad, y0: Math.min(...bs.map(b => b.y0)) - pad,
    x1: Math.max(...bs.map(b => b.x1)) + pad, y1: Math.max(...bs.map(b => b.y1)) + pad,
  }
}
