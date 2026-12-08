import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../lib/motion'

// A made-up Tuesday. Lanes use the app's chart palette, one colour per app.
const START = 9 * 60
const END = 18 * 60
const APPS = {
  code: { name: 'VS Code', colour: '#3987e5' },
  chrome: { name: 'Chrome', colour: '#d95926' },
  whatsapp: { name: 'WhatsApp', colour: '#199e70' },
  zoom: { name: 'Zoom', colour: '#d55181' },
}
type App = keyof typeof APPS
const LANE: [number, number, App][] = [
  [540, 610, 'chrome'], [610, 700, 'code'], [700, 715, 'whatsapp'], [715, 790, 'chrome'], [790, 855, 'code'],
  [855, 870, 'whatsapp'], [870, 960, 'code'], [960, 1010, 'chrome'], [1010, 1030, 'whatsapp'], [1030, 1075, 'zoom'], [1075, 1080, 'code'],
]
const FOUND: { at: number; app: App; kind: string; text: string }[] = [
  { at: 1062, app: 'zoom', kind: 'SAID IN A CALL', text: '“Let’s move the viva demo to Friday.”' },
  { at: 1015, app: 'whatsapp', kind: 'COPIED', text: 'Meet at the library at 5' },
  { at: 856, app: 'code', kind: 'ON SCREEN', text: "KeyError: 'user_id' in graph.py, line 42" },
  { at: 722, app: 'chrome', kind: 'ON SCREEN', text: 'Dijkstra’s algorithm, lecture 7 slides' },
  { at: 575, app: 'chrome', kind: 'ON SCREEN', text: 'Logitech M331 in your Amazon cart, Rs 799' },
]
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`

/** Scroll down to play a day backwards: the counter spins from 18:00 to 09:00, the playhead runs
 * back along the app lane, and each moment Rewind could find lights up as the tape passes it. */
export function RewindDay() {
  const section = useRef<HTMLElement>(null)
  const [p, setP] = useState(reducedMotion() ? 1 : 0)
  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const update = () => {
      raf = 0
      const el = section.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const total = r.height - innerHeight
      setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
    }
  }, [])

  const now = END - (END - START) * p
  const x = (m: number) => ((m - START) / (END - START)) * 100
  const passed = FOUND.filter(f => f.at >= now)
  const current = passed[passed.length - 1]
  return (
    <section className="rday" ref={section} aria-labelledby="rday-title" data-chapter="Your day">
      <div className="rday-pin">
        <div className="wrap">
          <p className="chapter mono"><span className="rec-dot" aria-hidden="true" /> A MADE-UP TUESDAY, PLAYED BACKWARDS</p>
          <h2 id="rday-title">Scroll to rewind your day.</h2>
          <p className="rday-clock mono" aria-hidden="true">
            <span className="rday-arrows">{'◀◀'}</span>{hhmm(now)}<span className="rday-sec">:{String(Math.floor((now * 60) % 60)).padStart(2, '0')}</span>
          </p>
          <div className="rday-lane" aria-hidden="true">
            {LANE.map(([a, b, app], i) => (
              <span key={i} className="rday-block" style={{ left: `${x(a)}%`, width: `${x(b) - x(a)}%`, background: APPS[app].colour,
                opacity: a >= now ? 1 : b > now ? 0.85 : 0.22 }} />
            ))}
            {FOUND.map(f => (
              <span key={f.at} className={`rday-pin-mark ${f.at >= now ? 'hit' : ''}`} style={{ left: `${x(f.at)}%` }} />
            ))}
            <span className="rday-head" style={{ left: `${x(now)}%` }} />
            <span className="rday-hours mono">{[9, 11, 13, 15, 17].map(h => <span key={h} style={{ left: `${x(h * 60)}%` }}>{h}:00</span>)}</span>
          </div>
          <ol className="rday-found">
            {FOUND.map(f => (
              <li key={f.at} className={f === current ? 'now' : f.at >= now ? 'seen' : ''}>
                <span className="mono rday-when">{hhmm(f.at)}</span>
                <span className="rday-app mono" style={{ color: APPS[f.app].colour }}>{'●'} {APPS[f.app].name} · {f.kind}</span>
                <span className="rday-text">{f.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
