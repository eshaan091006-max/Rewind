import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Reels } from '../components/Reels'
import { RewoundText } from '../components/RewoundText'
import { findingBox, findSecrets, KIND_LABEL, type Box, type Finding, type Kind, type Line } from '../lib/guard'
import { reducedMotion } from '../lib/motion'
import { play } from '../lib/sound'

/** The privacy guard, run on a screenshot in this browser tab. Nothing is uploaded. */

type Stage =
  | { kind: 'idle' }
  | { kind: 'working'; label: string; p: number }
  | { kind: 'done'; findings: Finding[]; boxes: { kind: Kind; box: Box }[]; size: [number, number]; words: number; seconds: number }
  | { kind: 'error'; message: string }

const REST = 20          // where the divider settles: most of the picture shows what Rewind saves
const MAX_SIDE = 2200   // bigger screenshots are scaled down first: faster, and plenty for reading

// A made-up chat, drawn on the page: three secrets and three look-alikes that must survive.
const SAMPLE = [
  { t: 'Swiggy: 482913 is your verification code. Do not share it.', who: 'SMS' },
  { t: 'Card number 4539 1488 0343 6467   Expiry 09/28', who: 'Asha' },
  { t: 'wifi password: Monsoon#1714', who: 'Asha' },
  { t: 'OPENAI_API_KEY=sk-proj-9xQ2mLp7Rt4vZk8WnB3c', who: 'You' },
  { t: 'Order #408-2219931-7745012 arrives tomorrow', who: 'Amazon' },
  { t: 'Call me on +91 98200 12345 after 6', who: 'Asha' },
]

function drawSample(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 1100
  c.height = 640
  const g = c.getContext('2d')!
  g.fillStyle = '#f4f2ec'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#1c1d23'
  g.fillRect(0, 0, c.width, 54)
  g.fillStyle = '#eceae4'
  g.font = '600 20px "Segoe UI", system-ui, sans-serif'
  g.fillText('Messages', 24, 35)
  SAMPLE.forEach((m, i) => {
    const y = 96 + i * 88
    const mine = m.who === 'You'
    g.font = '500 23px "Segoe UI", system-ui, sans-serif'
    const w = g.measureText(m.t).width + 40
    const x = mine ? c.width - w - 30 : 30
    g.fillStyle = mine ? '#ffe2b3' : '#ffffff'
    g.beginPath()
    g.roundRect(x, y, w, 58, 16)
    g.fill()
    g.fillStyle = '#17120a'
    g.fillText(m.t, x + 20, y + 37)
    g.fillStyle = '#7f828d'
    g.font = '500 14px "Segoe UI", system-ui, sans-serif'
    g.fillText(m.who, mine ? x + w - 34 : x + 4, y - 6)
  })
  return c
}

function toCanvas(img: CanvasImageSource & { width: number; height: number }): HTMLCanvasElement {
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * scale)
  c.height = Math.round(img.height * scale)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return c
}

/** Sweep the divider from the right edge to `end`, like a tape head, so the blacked-out version is
 * what you see first. A timer makes sure it lands even in a background tab. */
function wipeTo(end: number, setCut: (n: number) => void, frame: { current: number }) {
  if (reducedMotion()) return setCut(end)
  const start = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / 900)
    setCut(100 - (100 - end) * (1 - Math.pow(1 - p, 3)))
    if (p < 1) frame.current = requestAnimationFrame(step)
  }
  frame.current = requestAnimationFrame(step)
  setTimeout(() => { cancelAnimationFrame(frame.current); setCut(end) }, 950)
}

export function Try() {
  const [stage, setStage] = useState<Stage>({ kind: 'idle' })
  const [cut, setCut] = useState(50)
  const [drag, setDrag] = useState(false)
  const [outline, setOutline] = useState(false)
  const sweep = useRef(0)
  const before = useRef<HTMLCanvasElement>(null)
  const after = useRef<HTMLCanvasElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const busy = stage.kind === 'working'

  const run = useCallback(async (source: HTMLCanvasElement) => {
    if (busy) return
    const b = before.current
    const a = after.current
    if (!b || !a) return
    for (const c of [b, a]) { c.width = source.width; c.height = source.height; c.getContext('2d')!.drawImage(source, 0, 0) }
    cancelAnimationFrame(sweep.current)
    setCut(100)
    setOutline(false)
    setStage({ kind: 'working', label: 'Loading the reader', p: 0 })
    const started = performance.now()
    try {
      const { readImage } = await import('../lib/ocr')
      const lines: Line[] = await readImage(source, (label, p) => setStage({ kind: 'working', label, p }))
      const findings = findSecrets(lines)
      const g = a.getContext('2d')!
      g.fillStyle = '#000'
      const boxes = findings.map(f => ({ kind: f.kind, box: findingBox(lines, f) }))
      for (const { box } of boxes) g.fillRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0)
      play(findings.length ? 'slam' : 'beep')
      setStage({
        kind: 'done', findings, boxes, size: [source.width, source.height],
        words: lines.reduce((n, l) => n + l.words.length, 0), seconds: (performance.now() - started) / 1000,
      })
      wipeTo(REST, setCut, sweep)
    } catch (e) {
      setStage({ kind: 'error', message: e instanceof Error ? e.message : String(e) })
    }
  }, [busy])

  useEffect(() => () => cancelAnimationFrame(sweep.current), [])

  const openFile = useCallback((f: File | null | undefined) => {
    if (!f || !f.type.startsWith('image/')) return
    const url = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); void run(toCanvas(img)) }
    img.onerror = () => { URL.revokeObjectURL(url); setStage({ kind: 'error', message: "That file isn't an image this browser can open." }) }
    img.src = url
  }, [run])

  // Paste a screenshot straight from the clipboard (Win + Shift + S, then Ctrl + V).
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find(i => i.type.startsWith('image/'))
      if (item) { e.preventDefault(); openFile(item.getAsFile()) }
    }
    addEventListener('paste', onPaste)
    return () => removeEventListener('paste', onPaste)
  }, [openFile])

  const counts = stage.kind === 'done'
    ? Object.entries(stage.findings.reduce<Record<string, number>>((m, f) => ({ ...m, [f.kind]: (m[f.kind] ?? 0) + 1 }), {}))
    : []
  const shown = stage.kind !== 'idle'

  return (
    <section className="page try-page">
      <p className="rec mono"><Reels size={28} /> THE PRIVACY GUARD, IN YOUR BROWSER</p>
      <RewoundText text="Black it out yourself" accentLast />
      <p className="lede">
        Give it a screenshot. This page reads it and blacks out card numbers, one-time codes, passwords and API keys
        the way Rewind does before it saves anything. It all happens in this tab: nothing is uploaded, and it still
        works with your Wi-Fi off.
      </p>

      <div className={`try-drop ${drag ? 'over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); openFile(e.dataTransfer.files[0]) }}>
        <div className="cta">
          <button type="button" className="btn primary" disabled={busy} onClick={() => run(drawSample())}>{'▶'} Try our sample</button>
          <button type="button" className="btn" disabled={busy} onClick={() => file.current?.click()}>Choose a screenshot</button>
          <input ref={file} type="file" accept="image/*" hidden onChange={e => { openFile(e.target.files?.[0]); e.target.value = '' }} />
        </div>
        <p className="faint small">
          <span className="hint-pointer">…or drop an image here, or press <kbd>Win</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd> and paste it with <kbd>Ctrl</kbd> + <kbd>V</kbd>. </span>
          <span className="hint-touch">Pick a screenshot from your photos. </span>
          The reader (about 6 MB) loads the first time.
        </p>
      </div>

      <div className={`try-stage ${shown ? 'on' : ''}`} hidden={!shown}>
        {stage.kind === 'working' && (
          <div className="try-osd mono" role="status">
            <span>{'◀◀'} {stage.label.toUpperCase()}</span>
            <span className="try-bar"><span style={{ transform: `scaleX(${Math.max(0.03, stage.p)})` }} /></span>
          </div>
        )}
        {stage.kind === 'error' && <p className="try-error" role="alert">Couldn't read that: {stage.message}</p>}
        <div className={`try-wipe ${busy ? 'reading' : ''} ${outline ? 'outlined' : ''}`} style={{ ['--cut' as string]: `${cut}%` }}>
          <canvas ref={before} className="try-before" aria-label="Your screenshot" />
          <canvas ref={after} className="try-after" aria-label="What Rewind would save" />
          {stage.kind === 'done' && (
            <>
              <span className="try-tag mono left" aria-hidden="true">WHAT YOU SEE</span>
              <span className="try-tag mono right" aria-hidden="true">WHAT REWIND SAVES</span>
              <span className="try-handle" aria-hidden="true" />
              {outline && (
                <span className="try-marks" aria-hidden="true">
                  {stage.boxes.map(({ kind, box }, i) => (
                    <span key={i} className="try-mark" style={{
                      left: `${(box.x0 / stage.size[0]) * 100}%`, top: `${(box.y0 / stage.size[1]) * 100}%`,
                      width: `${((box.x1 - box.x0) / stage.size[0]) * 100}%`, height: `${((box.y1 - box.y0) / stage.size[1]) * 100}%`,
                    }}><span className="mono">{KIND_LABEL[kind]}</span></span>
                  ))}
                </span>
              )}
              <input type="range" min={0} max={100} value={cut} onChange={e => setCut(Number(e.target.value))}
                aria-label="Drag to compare your screenshot with what Rewind would save" />
            </>
          )}
        </div>
        {stage.kind === 'done' && (
          <div className="try-result" role="status">
            {stage.findings.length > 0 ? (
              <>
                <p className="try-found">Blacked out {stage.findings.length} {stage.findings.length === 1 ? 'secret' : 'secrets'}:</p>
                <ul className="try-chips">
                  {counts.map(([k, n]) => <li key={k} className="mono">{KIND_LABEL[k as Kind]}{n > 1 ? ` ×${n}` : ''}</li>)}
                </ul>
              </>
            ) : <p className="try-found">Nothing secret found on this one.</p>}
            {stage.findings.length > 0 && (
              <button type="button" className="btn small" aria-pressed={outline} onClick={() => setOutline(o => !o)}>
                {outline ? 'Hide the outlines' : 'Show what got hidden'}
              </button>
            )}
            <p className="faint small">Read {stage.words} words in {stage.seconds.toFixed(1)} s, in this tab. Drag the line to compare.</p>
          </div>
        )}
      </div>

      <p className="muted small try-note">
        This page runs Rewind's rules for cards (checked with the Luhn checksum), one-time codes, passwords and keys.
        The app also uses a trained classifier and hides text it could not read, so it catches a little more.
        Password managers, private windows and banking sites are never captured at all. <Link to="/security">More on the guard</Link>.
      </p>
    </section>
  )
}
