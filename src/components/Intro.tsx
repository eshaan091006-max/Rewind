import { useCallback, useEffect, useRef, useState } from 'react'
import { vhsLevel } from '../lib/vhs'
import { reducedMotion } from '../lib/motion'
import { play } from '../lib/sound'
import { OUT_MS, REPLAY, SEEN, shouldPlay, TIMELINE, type Phase } from '../lib/intro'

/** The tape loading in: CRT power-on, snow with a rewinding counter, the logo building itself,
 * then the picture tearing away to the page. About 3.6 s, once per visit, skippable with any key
 * or click. Off when the tracking knob is off or the system asks for reduced motion. */

function alreadySeen(): boolean {
  try { return sessionStorage.getItem(SEEN) === '1' } catch { return false }
}

function markSeen() {
  try { sessionStorage.setItem(SEEN, '1') } catch { /* private mode */ }
}

/** "◀◀ 00:41:07:12", racing back to zero as the snow runs. */
function timecode(frames: number): string {
  const f = Math.max(0, Math.floor(frames))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(Math.floor(f / 108000))}:${p(Math.floor(f / 1800) % 60)}:${p(Math.floor(f / 30) % 60)}:${p(f % 30)}`
}

function Snow() {
  const ref = useRef<HTMLCanvasElement>(null)
  const code = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    const ctx = el?.getContext?.('2d')
    if (!el || !ctx) return
    // Chunky low-resolution snow, scaled up with pixelated rendering: cheap and authentic.
    const w = 200
    const h = 120
    el.width = w
    el.height = h
    const img = ctx.createImageData(w, h)
    const start = performance.now()
    const span = TIMELINE[2][1] - TIMELINE[1][1]
    let raf = 0
    const draw = (now: number) => {
      const t = Math.min(1, (now - start) / span)
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() * 255
        d[i] = v
        d[i + 1] = v
        d[i + 2] = v
        d[i + 3] = 255
      }
      // A bright tracking band rolling down the picture
      const band = Math.floor(((now - start) / 9) % h)
      for (let y = band; y < Math.min(h, band + 6); y++)
        for (let x = 0; x < w; x++) d[(y * w + x) * 4 + 3] = 120
      ctx.putImageData(img, 0, 0)
      if (code.current) code.current.textContent = timecode(74_000 * (1 - t) ** 2.2)
      if (bar.current) bar.current.style.transform = `scaleX(${1 - t})`
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="intro-snow">
      <canvas ref={ref} />
      <div className="intro-osd mono">
        <span className="intro-rew">{'◀◀'} REW</span>
        <span ref={code} className="intro-code">00:41:07:12</span>
        <span className="intro-tape"><span ref={bar} /></span>
        <span className="intro-hint">LOADING YOUR TAPE</span>
      </div>
    </div>
  )
}

function LogoBuild() {
  const word = 'REWIND'
  return (
    <div className="intro-logo">
      <svg viewBox="0 0 52 52" className="intro-mark" aria-hidden="true">
        <rect className="im-tile-line" x="2" y="2" width="48" height="48" rx="13" pathLength={1} />
        <rect className="im-tile" x="2" y="2" width="48" height="48" rx="13" />
        <path className="im-tri im-tri-1" d="M39 15v22L24 26z" />
        <path className="im-tri im-tri-2" d="M26 15v22L11 26z" />
        <circle className="im-ring" cx="45" cy="7" r="6" />
        <circle className="im-dot" cx="45" cy="7" r="6" />
      </svg>
      <p className="intro-word" aria-hidden="true">
        {[...word].map((ch, i) => (
          <span key={i} style={{ ['--d' as string]: `${(word.length - i) * 55 + 620}ms` }}>{ch}</span>
        ))}
      </p>
      <p className="intro-play mono" aria-hidden="true">PLAY {'▶'}</p>
    </div>
  )
}

export function Intro({ path }: { path: string }) {
  const [phase, setPhase] = useState<Phase>(() =>
    shouldPlay({
      path, level: typeof document === 'undefined' ? 0 : vhsLevel(), reduced: reducedMotion(),
      seen: alreadySeen(), canObserve: typeof IntersectionObserver !== 'undefined',
    }) ? 'power' : 'done')
  const [run, setRun] = useState(0)   // bumped to replay
  const timers = useRef<number[]>([])

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const finish = useCallback(() => {
    clear()
    setPhase(p => (p === 'done' ? p : 'out'))
    timers.current.push(window.setTimeout(() => setPhase('done'), OUT_MS))
  }, [])

  // Run the timeline.
  useEffect(() => {
    if (phase === 'done' || phase === 'out') return
    markSeen()
    clear()
    for (const [p, at] of TIMELINE.slice(1)) timers.current.push(window.setTimeout(() => setPhase(p), at))
    return clear
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run])

  // With sound on: the cassette goes in, the tape winds, the logo slams and beeps.
  useEffect(() => {
    if (phase === 'power') play('clunk')
    if (phase === 'snow') play('whirr', 1.15)
    if (phase !== 'logo') return
    const t = [window.setTimeout(() => play('slam'), 500), window.setTimeout(() => play('beep'), 880)]
    return () => t.forEach(clearTimeout)
  }, [phase])

  // The page waits underneath (hero animations paused) until the tape has loaded.
  useEffect(() => {
    const html = document.documentElement
    html.classList.toggle('intro-on', phase !== 'done' && phase !== 'out')
    html.classList.toggle('intro-lock', phase !== 'done')
  }, [phase])
  useEffect(() => () => document.documentElement.classList.remove('intro-on', 'intro-lock'), [])

  // Any key, click or tap skips; the logo on the home page replays.
  useEffect(() => {
    if (phase === 'done' || phase === 'out') return
    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return
      finish()
    }
    addEventListener('keydown', skip)
    addEventListener('pointerdown', skip)
    return () => {
      removeEventListener('keydown', skip)
      removeEventListener('pointerdown', skip)
    }
  }, [phase, finish])
  useEffect(() => {
    const replay = () => {
      if (vhsLevel() === 0) return
      clear()
      setRun(r => r + 1)
      setPhase('power')
    }
    addEventListener(REPLAY, replay)
    return () => removeEventListener(REPLAY, replay)
  }, [])

  if (phase === 'done') return null
  return (
    <div className={`intro is-${phase}`} key={run} role="presentation">
      <div className="intro-bands" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <span key={i} style={{ ['--i' as string]: i }} />)}
      </div>
      <div className="intro-stage" aria-hidden="true">
        <div className="intro-power" />
        {phase === 'snow' && <Snow />}
        {(phase === 'logo' || phase === 'out') && <LogoBuild />}
      </div>
      <button type="button" className="intro-skip mono" onClick={finish}>Skip {'▶▶'}</button>
    </div>
  )
}
