import { Fragment, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { DownloadButton } from '../components/DownloadButton'
import { HeroDemo } from '../components/HeroDemo'
import { PlayheadCursor } from '../components/Extras'
import { Numbers, Quotes, ReelDeck } from '../components/HomeExtras'
import { Redactor } from '../components/Redactor'
import { Reels } from '../components/Reels'
import { RewindDay } from '../components/RewindDay'
import { TapeNoise } from '../components/TapeNoise'
import { config } from '../config'
import { TICKER } from '../content'
import { reducedMotion, useReveal } from '../lib/motion'

/** The pointer drives the tape: moving fast splits the headline into red and cyan (more speed,
 * more split), and an amber spotlight follows it across the hero. */
function useTapeSpeed<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    let chroma = 0
    let last: { x: number; y: number; t: number } | null = null
    let raf = 0
    const settle = () => {
      chroma *= 0.88
      el.style.setProperty('--chroma', chroma.toFixed(2))
      raf = chroma > 0.05 ? requestAnimationFrame(settle) : 0
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
      el.style.setProperty('--lit', '1')
      const now = performance.now()
      if (last) {
        const speed = Math.hypot(e.clientX - last.x, e.clientY - last.y) / Math.max(8, now - last.t)
        chroma = Math.min(9, Math.max(chroma, speed * 3.2))
        if (!raf) raf = requestAnimationFrame(settle)
      }
      last = { x: e.clientX, y: e.clientY, t: now }
    }
    const leave = () => { last = null; el.style.setProperty('--lit', '0') }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])
  return ref
}

const CHAPTERS = [
  { n: 'A1', to: '/how-it-works', title: 'How it works', body: 'Capture, read, hide secrets, search. Four steps, all on your laptop.', img: '/screens/real-deploy.webp' },
  { n: 'A2', to: '/security', title: 'Security', body: 'What is never captured, what is blacked out, and how we tested it.', img: '/screens/real-vercel.webp' },
  { n: 'B1', to: '/compare', title: 'Compare', body: 'Rewind next to Microsoft Recall, browser history and screenshots.', img: '/screens/real-github.webp' },
  { n: 'B2', to: '/pricing', title: 'Pricing', body: 'Free during the beta. Pro is planned, and you help set its price.', img: '/screens/welcome.webp' },
]

const HEADLINE = "Find anything you've seen on your screen."

/** The headline arrives the way a tape rewinds: last letter first, each one torn in from the right. */
function RewoundHeadline() {
  const words = HEADLINE.split(' ')
  let i = 0
  const total = HEADLINE.replace(/ /g, '').length
  return (
    <h1 className="mega glitch" data-text={HEADLINE}>
      {words.map((w, wi) => (
        <Fragment key={wi}>
          <span className="mega-word">
            {[...w].map(ch => {
              const n = i++
              return <span className="mega-ch" key={n} style={{ ['--d' as string]: `${(total - n) * 22}ms` }}>{ch}</span>
            })}
          </span>
          {wi < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </h1>
  )
}

/** Two rows of huge outlined type that slide against the scroll. */
function GiantType({ text }: { text: string }) {
  const row1 = useRef<HTMLDivElement>(null)
  const row2 = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const update = () => {
      raf = 0
      const y = scrollY
      if (row1.current) row1.current.style.transform = `translateX(${-(y * 0.35) % 1200}px)`
      if (row2.current) row2.current.style.transform = `translateX(${-1200 + ((y * 0.5) % 1200)}px)`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', on, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', on)
    }
  }, [])
  const line = Array.from({ length: 8 }, () => text).join(' ')
  return (
    <div className="giant" aria-hidden="true">
      <div className="giant-row" ref={row1}>{line}</div>
      <div className="giant-row solid" ref={row2}>{line}</div>
    </div>
  )
}

export function Home() {
  const root = useReveal<HTMLDivElement>()
  const hero = useTapeSpeed<HTMLElement>()
  return (
    <div className="landing" ref={root}>
      <section className="hero hero-x" ref={hero} data-chapter="Start">
        <TapeNoise />
        <PlayheadCursor area={hero} />
        <div className="hero-copy">
          <p className="rec mono"><span className="rec-dot" aria-hidden="true" /> REC <Reels size={34} /> <span className="faint">SP · 00:00:00:00</span></p>
          <RewoundHeadline />
          <p className="lede">
            Rewind is a private, on-device screen memory for everyday Windows laptops. Describe what you saw,
            and rewind straight to it. Nothing ever leaves your laptop.
          </p>
          <div className="cta">
            {config.downloadUrl ? (
              <>
                <DownloadButton />
                <Link className="btn" to="/how-it-works">How it works</Link>
              </>
            ) : (
              <>
                <Link className="btn primary" to="/how-it-works">How it works</Link>
                <span className="soon-chip mono"><span className="rec-dot" aria-hidden="true" /> Installer coming soon</span>
              </>
            )}
          </div>
          <p className="faint small">
            Free beta · Windows 10 and 11 · no account, no cloud · <Link to="/security#how-we-tested">How we tested</Link>
          </p>
        </div>
        <div className="hero-demo">
          <p className="demo-try mono">{'▼'} TRY IT: THE REAL APP, SEARCHING A REAL TAPE FROM OUR PC</p>
          <HeroDemo />
        </div>
      </section>

      <GiantType text={'◀◀ REWIND'} />

      <RewindDay />

      <Numbers />

      <section className="band privacy-x" data-chapter="Privacy">
        <div className="wrap privacy-x-grid">
          <div className="reveal">
            <p className="chapter mono"><span className="rec-dot" aria-hidden="true" /> THE PRIVACY GUARD</p>
            <h2>Secrets are blacked out before anything is saved.</h2>
            <p className="lede">
              OTPs, card numbers, passwords and keys are found and covered on your laptop, before a single
              pixel is written. Private windows, banking sites and password managers are never captured at all.
            </p>
            <div className="cta">
              <Link className="btn primary" to="/try">{'▶'} Try it on your own screenshot</Link>
              <Link className="btn" to="/security">What's never captured</Link>
            </div>
          </div>
          <div className="reveal"><Redactor /></div>
        </div>
      </section>

      <ReelDeck />

      <div className="ticker" aria-hidden="true">
        <div className="ticker-row mono">
          {[...TICKER, ...TICKER].map((t, i) => <span key={i}>{'◀◀'} {t}</span>)}
        </div>
      </div>

      <Quotes />

      <section className="band" data-chapter="Chapters">
        <div className="wrap reveal">
          <h2>Pick a chapter</h2>
          <div className="chapters">
            {CHAPTERS.map(c => (
              <Link key={c.to} to={c.to} className="cassette">
                <span className="cassette-label mono"><span>SIDE {c.n}</span><span>{'▶'}</span></span>
                <span className="cassette-window" aria-hidden="true">
                  <img src={c.img} alt="" loading="lazy" />
                  <span className="cassette-reels"><Reels size={40} speed={4} /></span>
                </span>
                <strong>{c.title}</strong>
                <span className="muted">{c.body}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band final final-x" data-chapter="Get it">
        <div className="wrap final-inner reveal">
          <Reels size={60} speed={2} />
          <h2 className="final-big glitch" data-text="Stop losing what you've already seen.">Stop losing what you've already seen.</h2>
          <div className="cta">
            <DownloadButton />
            <Link className="btn" to="/download">Install guide</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
