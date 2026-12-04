import { Count } from '../components/Count'
import { PageHero } from '../components/PageHero'
import { useReveal } from '../lib/motion'
import { NextChapter } from './HowItWorks'

const RESULTS: [string, string][] = [
  ['96.3%', 'of 160 planted fake secrets protected with Windows OCR'],
  ['100%', 'protected with Tesseract OCR'],
  ['0.8%', 'harmless look-alikes (order IDs, phone numbers) wrongly hidden'],
  ['93%', 'of test searches found the right moment in the top five'],
  ['55% → 100%', 'paraphrased searches found, keyword-only vs with search by meaning'],
  ['0.3 s · 21 KB', 'of work and disk per stored screen'],
]

export function Security() {
  const root = useReveal<HTMLDivElement>()
  return (
    <div className="landing" ref={root}>
      <PageHero chapter="SIDE A2 · SECURITY" tc="00:02:00:00" title="Private by design, not by promise">
        The privacy guard runs before anything touches the disk. What it can't read, it hides.
      </PageHero>

      <section className="band privacy">
        <div className="wrap privacy-grid reveal">
          <dl className="rules">
            <div><dt>Never captured</dt><dd>Private and incognito windows, net banking and PayPal, password managers, <code>.env</code>, SSH key and credentials files, and any app or site you exclude.</dd></div>
            <div><dt>Blacked out before saving</dt><dd>Card numbers, OTPs, passwords and API keys, plus long text the OCR couldn't read. Gone for good, unless you choose to keep them encrypted so you can reveal them later (off by default).</dd></div>
            <div><dt>Kept, encrypted</dt><dd>Everything else, for 30 days by default, locked with a key held by Windows.</dd></div>
            <div><dt>Never sent anywhere</dt><dd>No account, no cloud, no analytics. Rewind works with the network switched off.</dd></div>
          </dl>
          <figure className="shot">
            <img src="/screens/real-vercel.webp" width={1440} height={900} loading="lazy"
              alt="A saved screen from our own PC with three things blacked out and a note saying so" />
            <figcaption className="faint small">A screen from our own PC as Rewind stored it: three things were blacked out before it reached the disk.</figcaption>
          </figure>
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
            {RESULTS.map(([n, label]) => (
              <div key={n}><strong className="mono"><Count text={n} /></strong><span>{label}</span></div>
            ))}
          </div>
          <p className="faint small">
            Real screens are messier than generated ones, so real-world results will be somewhat lower. For anything
            you'd never want saved, pause Rewind from the tray first.
          </p>
        </div>
      </section>

      <NextChapter to="/compare" label="Next: Compare" />
    </div>
  )
}
