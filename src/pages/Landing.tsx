import type { PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { Count } from '../components/Count'
import { DownloadButton } from '../components/DownloadButton'
import { Reels } from '../components/Reels'
import { ScrollDeck } from '../components/ScrollDeck'
import { TapeNoise } from '../components/TapeNoise'
import { config } from '../config'
import { reducedMotion, useReveal } from '../lib/motion'
import './landing.css'

const STEPS = [
  { tc: '00:00:00', title: 'Capture', body: 'Every few seconds Rewind keeps a picture of the screen you are using. Unchanged screens are skipped.' },
  { tc: '00:00:01', title: 'Read', body: "The text on screen is read on your laptop, by Windows' built-in OCR or Tesseract." },
  { tc: '00:00:01', title: 'Hide secrets', body: 'Passwords, OTPs, card numbers and API keys are blacked out before anything is written to disk.' },
  { tc: 'any time', title: 'Search', body: 'Describe what you saw, in your own words and times, and jump straight to that moment.' },
]

const FEATURES = [
  ['Search by meaning', '"that python crash" finds a screen that said Traceback ... KeyError, with no words in common.'],
  ['Search with time', '"yesterday afternoon", "last tuesday", "in the last 2 hours" narrow the search for you.'],
  ['A timeline you can scrub', 'Step frame by frame through any day, with every app and every search match marked.'],
  ['Works offline', 'Reading, searching and the search model all run on your laptop. No account, no cloud.'],
  ['Light on your laptop', 'About 0.3 seconds of work per new screen. Screens that have not changed are skipped after a quick check.'],
  ['You stay in control', 'Pause from the tray, exclude apps and sites, choose how long history is kept, delete it all.'],
]

const COMPARE: [string, string, string, string, string][] = [
  ['Runs on a regular laptop', 'No: Copilot+ PCs only', 'Yes', 'Yes', 'Yes'],
  ['Text from any app', 'Yes', 'Web titles and URLs only', 'Only if you remembered', 'Yes'],
  ['Search by meaning', 'Yes', 'No', 'No', 'Yes'],
  ['Hides secrets before saving', 'Added in its 2025 rework', 'Not applicable', 'No', 'Yes'],
  ['Open and auditable', 'No', 'Depends on the browser', 'Not applicable', 'Yes'],
]

const FAQ = [
  ['Does Rewind upload anything?', 'No. Screenshots, text and the search index are encrypted and stay on your laptop. Rewind works with the network switched off.'],
  ['Is it safe to leave running?', "Rewind never captures private browser windows, banking sites, password managers or secret files, and blacks out passwords, OTPs, card numbers and API keys before saving. In our tests that caught 96% to 100% of planted secrets, so for anything you'd never want saved, pause it first."],
  ['Will it slow my laptop down?', 'It does about 0.3 seconds of work when your screen changes, and screens that have not changed are skipped after a quick check. Pause it from the tray whenever you need every bit of speed.'],
  ['What does it cost?', 'Rewind is free during the beta. A Pro plan is planned; its price is being set by our market survey.'],
  ['Which computers does it run on?', 'Windows 10 or 11, 64-bit, with 8 GB of RAM. No graphics card or AI chip needed.'],
  ['How do I uninstall it?', 'Windows Settings → Apps → Installed apps → Rewind → Uninstall. You choose whether to keep or delete your saved history.'],
]

const TICKER = ['Nothing leaves your laptop', 'Search by meaning', 'Secrets blacked out before saving', 'Works offline', 'No account', 'Rewind anything']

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

export function Landing() {
  const root = useReveal<HTMLDivElement>()
  const price = config.proPrice ? `₹${Number(config.proPrice).toLocaleString('en-IN')} / year` : null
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
            <DownloadButton />
            <a className="btn" href="#how-it-works">How it works</a>
          </div>
          <p className="faint small">Free beta · Windows 10 and 11 · no account, no cloud</p>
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

      <section id="how-it-works" className="band">
        <div className="wrap reveal">
          <h2>Four steps, all on your laptop</h2>
          <ol className="steps">
            {STEPS.map(s => (
              <li key={s.title}>
                <span className="tc mono">{s.tc}</span>
                <h3>{s.title}</h3>
                <p className="muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band privacy">
        <div className="wrap privacy-grid reveal">
          <div>
            <h2>Private by design, not by promise</h2>
            <p className="lede">The privacy guard runs before anything touches the disk. What it can't read, it hides.</p>
            <dl className="rules">
              <div><dt>Never captured</dt><dd>Private and incognito windows, net banking and PayPal, password managers, <code>.env</code>, SSH key and credentials files, and any app or site you exclude.</dd></div>
              <div><dt>Blacked out before saving</dt><dd>Card numbers, OTPs, passwords and API keys, plus long text the OCR couldn't read.</dd></div>
              <div><dt>Kept, encrypted</dt><dd>Everything else, for 30 days by default, locked with a key held by Windows.</dd></div>
            </dl>
            <p><a href="#how-we-tested">How we tested this</a></p>
          </div>
          <figure className="shot">
            <img src="/screens/redacted.webp" width={1440} height={900} loading="lazy"
              alt="A saved checkout page with the card number blacked out and a note saying one item was blacked out before saving" />
            <figcaption className="faint small">A checkout as Rewind stored it: the card number never reached the disk.</figcaption>
          </figure>
        </div>
      </section>

      <section className="band">
        <div className="wrap reveal">
          <h2>Built for the way you remember</h2>
          <div className="features">
            {FEATURES.map(([t, b]) => (
              <div key={t} className="feature">
                <h3>{t}</h3>
                <p className="muted">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap reveal">
          <h2>How it compares</h2>
          <div className="scroll">
            <table className="compare">
              <thead>
                <tr><th /><th>Microsoft Recall</th><th>Browser history</th><th>Screenshots</th><th>Rewind</th></tr>
              </thead>
              <tbody>
                {COMPARE.map(([feature, ...cells]) => (
                  <tr key={feature}>
                    <th scope="row">{feature}</th>
                    {cells.map((c, i) => <td key={i} className={i === 3 ? 'us' : ''}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="pricing-title">
        <div className="wrap reveal">
          <h2 id="pricing-title">Pricing</h2>
          <div className="plans">
            <div className="plan">
              <h3>Free</h3>
              <p className="price mono">₹0</p>
              <p className="muted">Everything Rewind does today, during the beta.</p>
              <ul>
                <li>Search by words, meaning and time</li>
                <li>Privacy guard and encrypted storage</li>
                <li>Timeline, Settings, start at sign-in</li>
                <li>Windows OCR, or Tesseract if installed</li>
              </ul>
              <DownloadButton primary={false} />
            </div>
            <div className="plan pro">
              <h3>Pro <span className="tag">planned</span></h3>
              <p className={`price mono ${price ? "" : "pending"}`}>{price ?? "Price set by our survey"}</p>
              <p className="muted">Not on sale yet. Join the waitlist and we'll email you once, when it's ready.</p>
              <ul>
                <li>Tesseract bundled in the installer <span className="tag">planned</span></li>
                <li>Unlimited history <span className="tag">planned</span></li>
                <li>All monitors captured <span className="tag">planned</span></li>
                <li>Encrypted history backup <span className="tag">planned</span></li>
              </ul>
              <Link className="btn primary" to="/survey#waitlist">Join the waitlist</Link>
            </div>
          </div>
          <p className="faint small">Help set the price: <Link to="/survey">take the 3-minute survey</Link>.</p>
        </div>
      </section>

      <section id="how-we-tested" className="band tested">
        <div className="wrap reveal">
          <h2>How we tested</h2>
          <p className="lede">
            Every number here comes from our evaluation suite, run on made-up screens generated for testing (fonts,
            sizes and themes varied) on a regular laptop: 6 cores, 16 GB RAM, no graphics card. Privacy scores are on a
            held-out set the rules were never tuned on.
          </p>
          <div className="stats-grid">
            <div><strong className="mono"><Count text="96.3%" /></strong><span>of 160 planted fake secrets protected with Windows OCR</span></div>
            <div><strong className="mono"><Count text="100%" /></strong><span>protected with Tesseract OCR</span></div>
            <div><strong className="mono"><Count text="0.8%" /></strong><span>harmless look-alikes (order IDs, phone numbers) wrongly hidden</span></div>
            <div><strong className="mono"><Count text="93%" /></strong><span>of test searches found the right moment in the top five</span></div>
            <div><strong className="mono"><Count text="55% → 100%" /></strong><span>paraphrased searches found, keyword-only vs with search by meaning</span></div>
            <div><strong className="mono"><Count text="0.3 s · 21 KB" /></strong><span>of work and disk per stored screen</span></div>
          </div>
          <p className="faint small">Real screens are messier than generated ones, so real-world results will be somewhat lower.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap narrow-wrap reveal">
          <h2>Questions</h2>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p className="muted">{a}</p>
              </details>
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
      <ScrollDeck />
    </div>
  )
}
