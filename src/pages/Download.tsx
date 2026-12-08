import { Link } from 'react-router-dom'
import { Crt } from '../components/Crt'
import { DownloadButton } from '../components/DownloadButton'
import { RewoundText } from '../components/RewoundText'
import { Reels } from '../components/Reels'
import { Changelog, ReleaseCard } from '../components/Release'

export function Download() {
  return (
    <section className="page narrow download">
      <p className="rec mono"><Reels size={28} /> INSTALL</p>
      <RewoundText text="Download Rewind" accentLast />
      <p className="lede">Free during the beta. About a minute to install, no account needed.</p>
      <div className="cta" style={{ justifyContent: 'flex-start' }}>
        <DownloadButton />
      </div>
      <p className="faint small">Windows 10 or 11, 64-bit, 8 GB RAM. No graphics card or AI chip needed.</p>
      <ReleaseCard />

      <ol className="install-track">
      <li>
      <h2>Get past the Windows warning</h2>
      <p className="muted">
        Rewind is new and not yet code-signed, so Windows SmartScreen may show "Windows protected your PC" the first
        time. That warning is about the publisher being unknown, not about anything found in the file.
      </p>
      <ol className="muted">
        <li>Click <strong>More info</strong>.</li>
        <li>Check the app name says Rewind-Setup, then click <strong>Run anyway</strong>.</li>
      </ol>
      </li>

      <li>
      <h2>Install</h2>
      <p className="muted">
        Rewind Setup opens: press <strong>Install</strong>. Prefer to choose? <strong>Options</strong> lets you pick
        the folder, whether Rewind starts when you sign in, and a desktop shortcut. It installs for your user only,
        so it never asks for admin rights, and it takes under a minute. Already have Rewind? The same file updates it
        and keeps your history.
      </p>
      </li>

      <li>
      <h2>First run</h2>
      <p className="muted">
        A short welcome explains what Rewind keeps and what it never keeps. Rewind then sits in the tray, near the
        clock. Press <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>R</kbd> in any app, or click the tray icon, to search.
        Right-click the tray icon to pause.
      </p>
      <Crt src="/screens/welcome.webp" width={750} height={813} tl="▶ FIRST RUN"
        alt="Rewind's welcome screen listing what it records, what it never records, and how to pause" />
      </li>
      </ol>

      <h2>Uninstall</h2>
      <p className="muted">
        Windows Settings → Apps → Installed apps → Rewind → Uninstall. Rewind's uninstaller keeps your saved history
        unless you switch off "Keep my history".
      </p>

      <Changelog />

      <p className="muted">Questions or problems? Try the <Link to="/faq">FAQ</Link>, the <Link to="/security#how-we-tested">testing notes</Link> or the <Link to="/privacy">privacy policy</Link>.</p>
    </section>
  )
}
