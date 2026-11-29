import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import '../pages/landing.css'
import { Mark } from './Mark'
import { ScrollDeck } from './ScrollDeck'

const PAGES: [string, string][] = [
  ['/how-it-works', 'How it works'],
  ['/security', 'Security'],
  ['/compare', 'Compare'],
  ['/pricing', 'Pricing'],
  ['/download', 'Download'],
  ['/survey', 'Survey'],
]

export function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()

  // A new page starts at the top, or at its #section; the menu closes behind you.
  useEffect(() => {
    setOpen(false)
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.()
    else window.scrollTo?.({ top: 0 })
  }, [pathname, hash])

  return (
    <div className={`shell ${open ? 'menu-open' : ''}`}>
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Rewind home">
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
        </nav>
      </header>
      <main>
        <div key={pathname} className="page-cut">
          <Outlet />
        </div>
      </main>
      <footer className="footer">
        <p>Built by Eshaan Sinha &amp; Abhinav Kumar, St. Xavier's College, Mumbai.</p>
        <p>
          <Link to="/privacy">Privacy policy</Link> · <Link to="/terms">Terms</Link>
        </p>
      </footer>
      {pathname !== '/results' && <ScrollDeck />}
    </div>
  )
}
