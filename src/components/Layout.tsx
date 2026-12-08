import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import '../pages/landing.css'
import '../pages/crazy.css'
import '../pages/chapters.css'
import '../pages/intro.css'
import '../pages/extras.css'
import { Intro } from './Intro'
import { REPLAY } from '../lib/intro'
import { config } from '../config'
import { Mark } from './Mark'
import { ScrollDeck } from './ScrollDeck'
import { EasterEggs, SoundToggle } from './Extras'
import { TrackingKnob } from './TrackingKnob'
import { useVhs } from '../lib/vhs'
import { useMedia } from '../lib/motion'

const PHONE = '(max-width: 600px)'

const PAGES: [string, string][] = [
  ['/how-it-works', 'How it works'],
  ['/features', 'Features'],
  ['/try', 'Try it'],
  ['/security', 'Security'],
  ['/compare', 'Compare'],
  ['/pricing', 'Pricing'],
  ['/download', 'Download'],
]

export function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  // Turning the effects on or off restarts the page's animations under the new setting.
  const moving = useVhs() > 0
  const phone = useMedia(PHONE)

  // A new page starts at the top, or at its #section; the menu closes behind you.
  useEffect(() => {
    setOpen(false)
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.()
    else window.scrollTo?.({ top: 0 })
  }, [pathname, hash])

  return (
    <div className={`shell ${open ? 'menu-open' : ''}`}>
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Rewind home" onClick={() => { if (pathname === '/') window.dispatchEvent(new Event(REPLAY)) }}>
          <Mark size={26} />
          <span>Rewind</span>
        </Link>
        <button type="button" className="menu-btn mono" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(o => !o)}>
          <span aria-hidden="true">{open ? '■' : '▶'}</span> Menu
        </button>
        <nav id="main-nav" aria-label="Main">
          {PAGES.map(([to, label], i) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} style={{ ['--i' as string]: i }}>
              {label}
            </NavLink>
          ))}
          {config.surveyUrl && (
            <a href={config.surveyUrl} className="nav-survey" onClick={() => setOpen(false)} style={{ ['--i' as string]: PAGES.length }}>
              Survey ↗
            </a>
          )}
          {/* On phones the two corner buttons live here instead, so they never sit on top of the page. */}
          {phone && (
            <div className="menu-controls">
              <TrackingKnob />
              <SoundToggle />
            </div>
          )}
        </nav>
      </header>
      <main>
        <div key={`${pathname}:${moving}`} className="page-cut">
          <Outlet />
        </div>
      </main>
      <footer className="footer">
        <p>
          <Link to="/faq">FAQ</Link> · <Link to="/privacy">Privacy policy</Link> · <Link to="/terms">Terms</Link>
        </p>
        <p className="mono footer-psst">psst: type <kbd>rewind</kbd> anywhere</p>
      </footer>
      <Intro path={pathname} />
      <ScrollDeck />
      {!phone && (
        <>
          <TrackingKnob />
          <SoundToggle />
        </>
      )}
      <EasterEggs />
    </div>
  )
}
