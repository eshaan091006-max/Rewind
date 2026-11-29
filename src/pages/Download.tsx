import { Link } from 'react-router-dom'
import { DownloadButton } from '../components/DownloadButton'
import { Reels } from '../components/Reels'
import './landing.css'

export function Download() {
  return (
    <section className="page narrow download">
      <p className="rec mono"><Reels size={28} /> INSTALL</p>
      <h1>Download Rewind</h1>
      <p className="lede">Free during the beta. About a minute to install, no account needed.</p>
      <div className="cta" style={{ justifyContent: 'flex-start' }}>
        <DownloadButton />
      </div>
      <p className="faint small">Windows 10 or 11, 64-bit, 8 GB RAM. No graphics card or AI chip needed.</p>

      <h2>1. Get past the Windows warning</h2>
      <p className="muted">
        Rewind is new and not yet code-signed, so Windows SmartScreen may show "Windows protected your PC" the first
        time. That warning is about the publisher being unknown, not about anything found in the file.
      </p>
      <ol className="muted">
        <li>Click <strong>More info</strong>.</li>
        <li>Check the app name says Rewind-Setup, then click <strong>Run anyway</strong>.</li>
      </ol>

      <h2>2. Install</h2>
      <p className="muted">
        Follow the installer. It installs for your user only, so it doesn't need admin rights. Tick "Start Rewind
        when I sign in" if you want it running in the background every day.
      </p>

      <h2>3. First run</h2>
      <p className="muted">
        A short welcome explains what Rewind keeps and what it never keeps. Rewind then sits in the tray, near the
        clock. Press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Space</kbd> or click the tray icon to search. Right-click
        the tray icon to pause.
      </p>
      <figure className="shot">
        <img src="/screens/welcome.webp" width={760} height={560} loading="lazy"
          alt="Rewind's welcome screen listing what it records, what it never records, and how to pause" />
      </figure>

      <h2>Uninstall</h2>
      <p className="muted">
        Windows Settings → Apps → Installed apps → Rewind → Uninstall. The uninstaller asks whether to delete your
        saved history too.
      </p>

      <p className="muted">Questions or problems? See the <Link to="/#how-we-tested">testing notes</Link> or the <Link to="/privacy">privacy policy</Link>.</p>
    </section>
  )
}
