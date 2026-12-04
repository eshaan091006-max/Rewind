import { useEffect, useId, useRef } from 'react'
import type { Moment } from '../lib/demo'
import { useVhs } from '../lib/vhs'

const REWIND_MS = 1150
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')
const toSecs = (tc: string) => tc.split(':').reduce((a, b) => a * 60 + Number(b), 0)
const toTc = (s: number) => `${pad(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}`

/** A CRT showing one moment of the demo tape. When `seek` changes it plays a tape rewind (frames
 * rolling, snow, tracking tears, the counter spinning back) and lands on `moment`, or on
 * "no signal" when it is null. How hard it all hits follows the tracking knob; off = a plain
 * picture swap. */
export function VhsScreen({ moment, seek }: { moment: Moment | null; seek: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const tc = useRef<HTMLSpanElement>(null)
  const osd = useRef<HTMLSpanElement>(null)
  const split = useRef<SVGFEOffsetElement>(null)
  const split2 = useRef<SVGFEOffsetElement>(null)
  const level = useVhs()
  const levelRef = useRef(level)
  useEffect(() => { levelRef.current = level }, [level])
  const filterId = useId().replace(/:/g, '')
  const state = useRef({ img: null as HTMLImageElement | null, prev: null as HTMLImageElement | null, start: -1, nowSecs: 0,
    target: 0, tear: 0, chroma: 0, pointer: 0 })
  const images = useRef(new Map<string, HTMLImageElement>())

  // Start a rewind whenever a new search lands.
  useEffect(() => {
    const s = state.current
    const load = (src: string) => {
      let img = images.current.get(src)
      if (!img) {
        img = new Image()
        img.src = src
        images.current.set(src, img)
      }
      return img
    }
    s.prev = s.img
    s.img = moment ? load(moment.src) : null
    s.nowSecs = s.start < 0 ? toSecs('23:59:59') : s.target
    s.target = moment ? toSecs(moment.when) : 0
    s.start = performance.now()
    if (osd.current) osd.current.textContent = levelRef.current ? '◀◀ REW' : moment ? '▶ PLAY' : 'NO SIGNAL'
  }, [moment, seek])

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext?.('2d')
    if (!el || !ctx) return
    const s = state.current
    const k = [0, 0.45, 1, 1.9][level]
    let raf = 0
    let visible = true
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const resize = () => {
      w = el.clientWidth
      h = el.clientHeight
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const fit = (img: HTMLImageElement) => {
      const iw = img.naturalWidth || 16
      const ih = img.naturalHeight || 10
      const sc = Math.min(w / iw, h / ih)
      const dw = iw * sc
      const dh = ih * sc
      return { dw, dh, x: (w - dw) / 2, y: (h - dh) / 2, sc }
    }
    // The picture in thin horizontal slices, each nudged sideways: wobble, plus a torn band.
    const picture = (img: HTMLImageElement, warp: number, tearY: number, tear: number, t: number, rollY = 0) => {
      if (!img.complete || !img.naturalWidth) return
      const f = fit(img)
      if (warp < 0.05 && tear < 0.05 && rollY === 0) {
        ctx.drawImage(img, f.x, f.y, f.dw, f.dh)
        return
      }
      const step = 3
      for (let y = 0; y < f.dh; y += step) {
        const sy = y / f.sc
        const yy = (((f.y + y + rollY) % h) + h) % h
        const near = Math.abs(yy - tearY)
        let dx = Math.sin(yy * 0.045 + t * 2.6) * warp * 1.6
        if (near < 26 * tear + 2) dx += (Math.random() - 0.3) * 38 * tear * (1 - near / (26 * tear + 2))
        ctx.drawImage(img, 0, sy, img.naturalWidth, step / f.sc, f.x + dx, yy, f.dw, step + 0.5)
      }
    }
    const snow = (amount: number) => {
      const n = Math.round(w * h * 0.0016 * amount)
      for (let i = 0; i < n; i++) {
        const g = 120 + Math.random() * 135
        ctx.fillStyle = `rgba(${g},${g},${g},${0.35 + Math.random() * 0.5})`
        ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1)
      }
      for (let i = 0; i < 3 * amount; i++) {
        ctx.fillStyle = `rgba(236,234,228,${0.05 + Math.random() * 0.12})`
        ctx.fillRect(0, Math.random() * h, w, 1 + Math.random() * 7)
      }
    }
    const setChroma = (d: number) => {
      split.current?.setAttribute('dx', d.toFixed(2))
      split2.current?.setAttribute('dx', (-d).toFixed(2))
    }

    const draw = (now: number) => {
      const t = now / 1000
      ctx.fillStyle = '#060709'
      ctx.fillRect(0, 0, w, h)
      const p = s.start < 0 ? 1 : Math.min(1, (now - s.start) / (k ? REWIND_MS : 1))
      if (p < 0.72) {
        // Seeking back: the old frame and the new one roll past, snow everywhere.
        const q = p / 0.72
        const roll = q * h * 5.5
        const frame = q < 0.5 ? s.prev ?? s.img : s.img ?? s.prev
        if (frame) picture(frame, 6 * k, (t * 900) % h, 1.2 * k, t, -roll)
        snow(3.5 * k)
        const secs = s.nowSecs + (s.target - s.nowSecs) * (1 - Math.pow(1 - q, 2))
        if (tc.current) tc.current.textContent = toTc(Math.max(0, secs))
        setChroma(7 * k * Math.sin(q * Math.PI))
      } else {
        const q = (p - 0.72) / 0.28
        const settle = 1 - q
        if (s.img) {
          // Idle: a constant faint wobble and, now and then, a tracking tear.
          if (s.tear <= 0 && Math.random() < 0.004 * k) s.tear = 1
          s.tear = Math.max(0, s.tear - 0.03)
          picture(s.img, (2.4 * settle + 0.35) * k, (t * 140) % h, (settle + s.tear * 0.8) * k, t)
          if (settle > 0) snow(settle * 1.6 * k)
        } else {
          snow(2.2 * Math.max(k, 0.6))
        }
        if (p === 1 && tc.current) tc.current.textContent = moment ? moment.when : '--:--:--'
        if (osd.current && p === 1) osd.current.textContent = moment ? '▶ PLAY' : 'NO SIGNAL'
        setChroma((settle * 4 + s.pointer * 2.4 + s.tear * 3) * k)
      }
    }
    const loop = (now: number) => {
      draw(now)
      raf = visible && !document.hidden && k > 0 ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop)
    }
    resize()
    // Images arrive after the first frame: draw again once each loads.
    images.current.forEach(img => { if (!img.complete) img.addEventListener('load', wake, { once: true }) })
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() }) : null
    io?.observe(el)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { resize(); wake() }) : null
    ro?.observe(el)
    document.addEventListener('visibilitychange', wake)
    wake()
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      ro?.disconnect()
      document.removeEventListener('visibilitychange', wake)
    }
  }, [level, moment, seek])

  const onMove = (e: React.PointerEvent) => {
    const r = wrap.current?.getBoundingClientRect()
    if (!r) return
    state.current.pointer = Math.abs((e.clientX - r.left) / r.width - 0.5) * 2
    wrap.current?.style.setProperty('--px', `${((e.clientX - r.left) / r.width - 0.5) * 2}`)
    wrap.current?.style.setProperty('--py', `${((e.clientY - r.top) / r.height - 0.5) * 2}`)
  }
  const onLeave = () => {
    state.current.pointer = 0
    wrap.current?.style.setProperty('--px', '0')
    wrap.current?.style.setProperty('--py', '0')
  }

  return (
    <div className="crt" ref={wrap} onPointerMove={onMove} onPointerLeave={onLeave}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset ref={split} in="r" dx="0" result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
          <feOffset ref={split2} in="gb" dx="0" result="gb2" />
          <feBlend in="r2" in2="gb2" mode="screen" />
        </filter>
      </svg>
      <div className="crt-glass">
        <canvas ref={canvas} className="crt-canvas" style={level ? { filter: `url(#${filterId})` } : undefined}
          role="img" aria-label={moment ? moment.alt : 'Static: nothing on the demo tape matches'} />
        {!level && moment && <img className="crt-still" src={moment.src} alt="" />}
        <span className="crt-osd crt-osd-tl mono" ref={osd}>{'▶ PLAY'}</span>
        <span className="crt-osd crt-osd-tr mono"><span className="rec-dot" aria-hidden="true" /> <span ref={tc}>{moment?.when ?? '--:--:--'}</span></span>
        <span className="crt-osd crt-osd-bl mono">{moment?.day ?? 'NO TAPE'}</span>
      </div>
    </div>
  )
}
