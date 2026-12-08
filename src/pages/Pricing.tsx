import { Link } from 'react-router-dom'
import { DownloadButton } from '../components/DownloadButton'
import { PageHero } from '../components/PageHero'
import { config } from '../config'
import { FAQ } from '../content'
import { useReveal } from '../lib/motion'
import { NextChapter } from './HowItWorks'

export function Pricing() {
  const root = useReveal<HTMLDivElement>()
  const price = config.proPrice ? `₹${Number(config.proPrice).toLocaleString('en-IN')} / year` : null
  return (
    <div className="landing" ref={root}>
      <PageHero chapter="SIDE B2 · PRICING" tc="00:04:00:00" title="Pricing">
        Free during the beta. Pro is planned, and its price is being set by people who answer our survey.
      </PageHero>

      <section className="band" aria-label="Pricing plans">
        <div className="wrap reveal">
          <div className="plans">
            <div className="plan">
              <h2 className="plan-name">Free</h2>
              <p className="price mono">₹0</p>
              <p className="muted">Everything Rewind does today, during the beta.</p>
              <ul>
                <li>Search by words, meaning and time, and Ask Rewind</li>
                <li>Privacy guard, encrypted storage, locked history</li>
                <li>My day, weekly wrap, time-lapse</li>
                <li>Tesseract bundled in the installer</li>
                <li>Every monitor captured</li>
                <li>Encrypted backup and restore</li>
                <li>Clipboard history and storage tiers</li>
                <li>Up to 90 days of history</li>
              </ul>
              <DownloadButton primary={false} />
            </div>
            <div className="plan pro">
              <h2 className="plan-name">Pro <span className="tag">planned</span></h2>
              <p className={`price mono ${price ? '' : 'pending'}`}>{price ?? 'Price set by our survey'}</p>
              <p className="muted">Not on sale yet. Join the waitlist and we'll email you once, when it's ready.</p>
              <ul>
                <li>Meeting memory: what was said in calls, written down on your PC</li>
                <li>Search by picture: find a screen by how it looked</li>
                <li>Daily notes for Obsidian or Notion</li>
                <li>A year of history</li>
                <li>Extra highlight colours</li>
                <li>AI studio: flash cards, meeting minutes and summaries <span className="tag">planned</span></li>
              </ul>
              {config.surveyUrl ? (
                <a className="btn primary" href={`${config.surveyUrl}/#waitlist`}>Join the waitlist</a>
              ) : (
                <button type="button" className="btn primary" disabled>Waitlist opening soon</button>
              )}
            </div>
          </div>
          {config.surveyUrl && (
            <p className="faint small">Help set the price: <a href={config.surveyUrl}>take the 3-minute survey</a>.</p>
          )}
        </div>
      </section>

      <section className="band">
        <div className="wrap narrow-wrap reveal">
          <h2>Questions</h2>
          <div className="faq">
            {FAQ.filter(([q]) => /upload|cost|computers|update|uninstall/i.test(q)).map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p className="muted">{a}</p>
              </details>
            ))}
          </div>
          <p><Link to="/faq">All questions →</Link></p>
        </div>
      </section>

      <NextChapter to="/download" label="Next: Download" />
    </div>
  )
}
