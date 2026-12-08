import { useEffect, useRef, useState } from 'react'
import { KEEP, matchEgg, type Egg } from '../lib/eggs'
import { reducedMotion } from '../lib/motion'
import { play, setSound, useSound } from '../lib/sound'
import { setVhsLevel } from '../lib/vhs'

/** The speaker button above the tracking knob: tape-deck sounds, off by default. */
export function SoundToggle() {
  const on = useSound()
  return (
    <button type="button" className={`sound-btn mono ${on ? 'on' : ''}`} onClick={() => setSound(!on)}
      aria-pressed={on} aria-label={on ? 'Sound on. Click to mute.' : 'Sound off. Click for tape-deck sounds.'}
      title="Tape-deck sounds">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {on
          ? <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          : <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
      </svg>
    </button>
  )
}

const OSD: Record<Egg, string> = {
  rewind: '◀◀ REWINDING',
  konami: '▶▶ TRACKING: MAX',
  slp: 'SLP ▶ SLOW PLAY',
}

/** Secret keys, typed anywhere outside a text box: "rewind" plays the page back to the top,
 * the Konami code turns the effects all the way up, "slp" slows every animation to a crawl. */
export function EasterEggs() {
  const [osd, setOsd] = useState<{ text: string; n: number } | null>(null)
  const keys = useRef<string[]>([])
  const slow = useRef(false)

  useEffect(() => {
    let hide = 0
    let slowTimer = 0
    const show = (text: string) => {
      setOsd(o => ({ text, n: (o?.n ?? 0) + 1 }))
      clearTimeout(hide)
      hide = window.setTimeout(() => setOsd(null), 1800)
    }
    const setSlow = (on: boolean) => {
      slow.current = on
      document.documentElement.classList.toggle('slp', on)
      clearInterval(slowTimer)
      const rate = on ? 0.25 : 1
      const apply = () => document.getAnimations?.().forEach(a => { a.playbackRate = rate })
      apply()
      if (on) slowTimer = window.setInterval(apply, 400)   // animations that start later slow down too
    }
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.ctrlKey || e.metaKey || e.altKey || t?.closest?.('input, textarea, select, [contenteditable]')) return
      keys.current = [...keys.current, e.key].slice(-KEEP)
      const egg = matchEgg(keys.current)
      if (!egg) return
      keys.current = []
      if (egg === 'rewind') {
        dispatchEvent(new Event('rewind-page'))
        show(OSD.rewind)
      } else if (egg === 'konami') {
        setVhsLevel(3)
        play('slam')
        show(OSD.konami)
      } else {
        if (reducedMotion()) return
        setSlow(!slow.current)
        play('beep')
        show(slow.current ? OSD.slp : '▶ PLAY')
      }
    }
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      clearTimeout(hide)
      clearInterval(slowTimer)
      document.documentElement.classList.remove('slp')
    }
  }, [])

  return (
    <div className="osd-toast mono" role="status" aria-live="polite">
      {osd && <span key={osd.n}>{osd.text}</span>}
    </div>
  )
}

/** On the hero, the pointer becomes a tape playhead that leaves a fading trail. Only for a mouse
 * (not touch), only with effects on; text boxes and buttons keep their normal cursor. */
export function PlayheadCursor({ area }: { area: React.RefObject<HTMLElement | null> }) {
  const head = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const trail = useRef<HTMLDivElement[]>([])
  useEffect(() => {
    const el = area.current
    if (!el || reducedMotion() || !window.matchMedia?.('(pointer: fine)').matches) return
    el.classList.add('playhead-area')
    const pts = Array.from({ length: trail.current.length }, () => ({ x: -100, y: -100 }))
    let target = { x: -100, y: -100 }
    let raf = 0
    let inside = false
    // The layer is fixed, but an animated page wrapper can become its frame: draw relative to the layer.
    const place = () => {
      const o = layer.current?.getBoundingClientRect() ?? { left: 0, top: 0 }
      const at = { x: target.x - o.left, y: target.y - o.top }
      if (head.current) head.current.style.transform = `translate(${at.x}px, ${at.y}px)`
      return at
    }
    const loop = () => {
      const at = place()
      // Each ghost follows the one in front of it, so the trail stretches out when you move fast.
      let lead = at
      pts.forEach((p, i) => {
        p.x += (lead.x - p.x) * 0.45
        p.y += (lead.y - p.y) * 0.45
        const g = trail.current[i]
        if (g) g.style.transform = `translate(${p.x}px, ${p.y}px)`
        lead = p
      })
      raf = inside ? requestAnimationFrame(loop) : 0
    }
    const move = (e: PointerEvent) => {
      target = { x: e.clientX, y: e.clientY }
      place()
      const overControl = !!(e.target as HTMLElement).closest?.('a, button, input, textarea, select, label, [role="button"]')
      el.classList.toggle('playhead-off', overControl)
      if (!inside) { inside = true; el.classList.add('playhead-on'); raf = requestAnimationFrame(loop) }
    }
    const leave = () => { inside = false; el.classList.remove('playhead-on') }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      el.classList.remove('playhead-area', 'playhead-on', 'playhead-off')
    }
  }, [area])
  return (
    <div className="playhead-layer" aria-hidden="true" ref={layer}>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="ph-cursor ghost" style={{ ['--g' as string]: i }} ref={el => { if (el) trail.current[i] = el }} />
      ))}
      <div className="ph-cursor" ref={head}><span /></div>
    </div>
  )
}
