import { Link, NavLink, Outlet } from 'react-router-dom'
import { Mark } from './Mark'

export function Layout() {
  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Rewind home">
          <Mark size={26} />
          <span>Rewind</span>
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>Product</NavLink>
          <NavLink to="/download">Download</NavLink>
          <NavLink to="/survey">Survey</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <p>Built by Eshaan Sinha &amp; Abhinav Kumar, St. Xavier's College, Mumbai.</p>
        <p>
          <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
        </p>
      </footer>
    </div>
  )
}
