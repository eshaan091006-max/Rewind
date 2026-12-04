import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { FEATURES, STEPS } from '../content'
import { useReveal } from '../lib/motion'

export function HowItWorks() {
  const root = useReveal<HTMLDivElement>()
  return (
    <div className="landing" ref={root}>
      <PageHero chapter="SIDE A1 · HOW IT WORKS" tc="00:01:00:00" title="Four steps, all on your laptop">
        Rewind keeps a picture of your screen every few seconds, reads it, hides anything secret, and lets you
        search it all later in your own words.
      </PageHero>

      <section className="band">
        <div className="wrap reveal">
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

      <section className="band">
        <div className="wrap privacy-grid reveal">
          <div>
            <h2>Describe it. Rewind finds it.</h2>
            <p className="lede">
              Search understands meaning and time together. "that python crash from tuesday" finds the traceback even
              if the words never match, and the timeline jumps straight to that moment.
            </p>
          </div>
          <figure className="shot">
            <img src="/screens/real-deploy.webp" width={1440} height={900} loading="lazy"
              alt="Search results for 'deploying my website' with the matching Vercel moment on the timeline" />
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

      <NextChapter to="/security" label="Next: Security" />
    </div>
  )
}

/** The "fast-forward to the next page" strip at the bottom of each chapter. */
export function NextChapter({ to, label }: { to: string; label: string }) {
  return (
    <section className="band next-chapter">
      <div className="wrap">
        <Link to={to} className="next-link">
          <span className="mono faint">▶▶ FF</span>
          <span>{label}</span>
        </Link>
      </div>
    </section>
  )
}
