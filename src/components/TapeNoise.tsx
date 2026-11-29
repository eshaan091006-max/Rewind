import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/motion'

interface Mote { x: number; y: number; r: number; vx: number; vy: number; hue: number; life: number }

/** Drifting tape dust, flicker and the odd tracking line, drawn on a canvas behind the hero.
 * Sleeps when off screen or in a background tab; draws one still frame under reduced motion. */
export function TapeNoise({ density = 1 }: { density?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext?.('2d')
    if (!el || !ctx) return
    let w = 0
    let h = 0
    let motes: Mote[] = []
    let raf = 0
    let visible = true
    let glitch = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const spawn = (): Mote => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.25, vy: -Math.random() * 0.35 - 0.05,
      hue: Math.random() < 0.18 ? 6 : Math.random() < 0.5 ? 38 : 45, life: Math.random(),
    })
    const resize = () => {
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      motes = Array.from({ length: Math.round((w * h) / 9000 * density) }, spawn)
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const m of motes) {
        m.x += m.vx
        m.y += m.vy
        m.life += 0.008
        if (m.y < -4 || m.x < -4 || m.x > w + 4) Object.assign(m, spawn(), { y: h + 4 })
        const a = 0.25 + 0.55 * Math.abs(Math.sin(m.life * 3))
        ctx.fillStyle = m.hue === 6 ? `rgba(255,77,61,${a})` : `hsla(${m.hue},100%,72%,${a * 0.8})`
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (glitch > 0 || Math.random() < 0.006) {
        glitch = glitch > 0 ? glitch - 1 : 14
        const y = (performance.now() / 6) % h
        ctx.fillStyle = 'rgba(236,234,228,0.045)'
        ctx.fillRect(0, y, w, 2 + Math.random() * 10)
        ctx.fillStyle = 'rgba(255,77,61,0.05)'
        ctx.fillRect(0, (y + 37) % h, w, 1)
      }
    }
    const loop = () => {
      draw()
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop)
    }
    resize()
    if (reducedMotion()) {
      draw()
      return
    }
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() })
      : null
    io?.observe(el)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(el)
    document.addEventListener('visibilitychange', wake)
    wake()
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      ro?.disconnect()
      document.removeEventListener('visibilitychange', wake)
    }
  }, [density])
  return <canvas ref={canvas} className="tape-noise" aria-hidden="true" />
}
