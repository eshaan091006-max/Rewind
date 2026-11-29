import type { PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { DownloadButton } from '../components/DownloadButton'
import { Reels } from '../components/Reels'
import { TapeNoise } from '../components/TapeNoise'
import { config } from '../config'
import { TICKER } from '../content'
import { reducedMotion, useReveal } from '../lib/motion'

/** Tilt the hero screenshot toward the pointer. */
function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse' || reducedMotion()) return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`)
  e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`)
}
function untilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--ry', '0deg')
  e.currentTarget.style.setProperty('--rx', '0deg')
}

const CHAPTERS = [
  { n: 'A1', to: '/how-it-works', title: 'How it works', body: 'Capture, read, hide secrets, search. Four steps, all on your laptop.', img: '/screens/search.webp' },
  { n: 'A2', to: '/security', title: 'Security', body: 'What is never captured, what is blacked out, and how we tested it.', img: '/screens/redacted.webp' },
  { n: 'B1', to: '/compare', title: 'Compare', body: 'Rewind next to Microsoft Recall, browser history and screenshots.', img: '/screens/settings.webp' },
  { n: 'B2', to: '/pricing', title: 'Pricing', body: 'Free during the beta. Pro is planned, and you help set its price.', img: '/screens/welcome.webp' },
]

export function Home() {
  const root = useReveal<HTMLDivElement>()
  return (
    <div className="landing" ref={root}>
      <section className="hero">
        <TapeNoise />
        <div className="hero-copy">
          <p className="rec mono"><span className="rec-dot" aria-hidden="true" /> REC <Reels size={34} /></p>
          <h1 className="glitch" data-text="Find anything you've seen on your screen.">Find anything you've seen on your screen.</h1>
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
        <figure className="hero-shot" onPointerMove={tilt} onPointerLeave={untilt}>
          <div className="screen">
            <img src="/screens/search.webp" width={1440} height={900}
              alt="Rewind finding a Stack Overflow page about a Python KeyError, and the traceback itself, after a search for 'that python crash'" />
          </div>
          <div className="scrubber" aria-hidden="true"><span className="playhead" /></div>
          <figcaption className="faint small">The real app, on made-up demo screens.</figcaption>
        </figure>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-row mono">
          {[...TICKER, ...TICKER].map((t, i) => <span key={i}>● {t}</span>)}
        </div>
      </div>

      <section className="band">
        <div className="wrap reveal">
          <h2>Pick a chapter</h2>
          <div className="chapters">
            {CHAPTERS.map(c => (
              <Link key={c.to} to={c.to} className="cassette">
                <span className="cassette-label mono"><span>SIDE {c.n}</span><span>▶</span></span>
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

      <section className="band final">
        <div className="wrap final-inner reveal">
          <Reels size={44} speed={3} />
          <h2>Stop losing what you've already seen.</h2>
          <div className="cta">
            <DownloadButton />
            <Link className="btn" to="/download">Install guide</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
