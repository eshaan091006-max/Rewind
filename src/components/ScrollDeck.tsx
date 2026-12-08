import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { reducedMotion } from '../lib/motion'
import { play } from '../lib/sound'
import { VhsRewind, type RewindPhase } from './VhsRewind'

interface Mark { label: string; at: number; el: HTMLElement }

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')
const counterText = (secs: number) => `${Math.floor(secs / 3600)}:${pad((secs / 60) % 60)}:${pad(secs % 60)}`
// A tape motor: spins up, runs flat out, then brakes hard just before the start of the tape.
const spool = (p: number) => (p < 0.2 ? 2.5 * p * p : p < 0.8 ? 0.1 + (p - 0.2) * 1.3333 : 1 - 2.5 * (1 - p) * (1 - p))
/** How fast the tape is moving at `p`, from 0 (stopped) to 1 (flat out). */
const motor = (p: number) => Math.min(1, (p < 0.2 ? 5 * p : p < 0.8 ? 1.3333 : 5 * (1 - p)) / 1.3333)

/** A tape counter pinned to the bottom of the page: the playhead follows the scroll position and
 * rewind button spools the page back to the top like a VCR rewinding with the picture on. */
export function ScrollDeck({ length = 180 }: { length?: number }) {
  const head = useRef<HTMLSpanElement>(null)
  const tc = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<RewindPhase>('idle')
  const counter = useRef<HTMLSpanElement>(null)
  const stopRun = useRef<(() => void) | null>(null)
  const [marks, setMarks] = useState<Mark[]>([])
  const { pathname } = useLocation()

  // Chapter marks: every section tagged data-chapter gets a notch on the track you can jump to.
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - innerHeight
      const els = [...document.querySelectorAll<HTMLElement>('main [data-chapter]')]
      setMarks(max > 0 ? els.map(el => ({
        label: el.dataset.chapter ?? '',
        at: Math.min(1, Math.max(0, (el.getBoundingClientRect().top + scrollY) / max)),
        el,
      })) : [])
    }
    const later = () => { if (!raf) raf = requestAnimationFrame(measure) }
    const settle = setTimeout(measure, 700)   // after the page's cut-in animation
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(later)
    ro?.observe(document.body)
    return () => { clearTimeout(settle); cancelAnimationFrame(raf); ro?.disconnect() }
  }, [pathname])

  const jump = (m: Mark) => {
    play('click')
    m.el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
      const secs = p * length
      if (head.current) head.current.style.left = `${p * 100}%`
      if (tc.current) tc.current.textContent = `00:${pad(secs / 60)}:${pad(secs % 60)}:${pad((secs * 25) % 25)}`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [length])

  // The "type rewind" easter egg plays the page back too.
  useEffect(() => {
    const on = () => rewind()
    addEventListener('rewind-page', on)
    return () => removeEventListener('rewind-page', on)
  })

  // Rewind for real: the page itself spools back to the top, fast in the middle and slow at the
  // ends, under a VHS picture-search look. Any wheel, touch or key press stops the tape.
  function rewind() {
    if (stopRun.current) return
    const from = scrollY
    const html = document.documentElement
    if (from < 2 || reducedMotion()) {
      play('click')
      return scrollTo({ top: 0, behavior: 'instant' })
    }
    const ms = Math.min(2600, Math.max(1100, 800 + from / 5))
    const tapeSecs = from / 2      // what the on-screen counter shows: a long page is a long tape
    play('whirr', ms / 1000)
    setPhase('rew')
    html.classList.add('rewinding')
    const t0 = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / ms)
      const e = spool(p)
      const speed = motor(p)
      scrollTo({ top: from * (1 - e), behavior: 'instant' })
      html.style.setProperty('--rw-speed', speed.toFixed(3))
      html.style.setProperty('--rw-x', `${((Math.random() - 0.5) * 10 * speed).toFixed(1)}px`)
      if (counter.current) counter.current.textContent = counterText(tapeSecs * (1 - e))
      if (p < 1) raf = requestAnimationFrame(frame)
      else finish(true)
    }
    const interrupt = () => finish(false)
    const fallback = setTimeout(() => finish(true), ms + 150)   // a background tab never gets frames
    function finish(toTop: boolean) {
      cancelAnimationFrame(raf)
      clearTimeout(fallback)
      removeEventListener('wheel', interrupt)
      removeEventListener('touchstart', interrupt)
      removeEventListener('keydown', interrupt)
      stopRun.current = null
      if (toTop) scrollTo({ top: 0, behavior: 'instant' })
      html.classList.remove('rewinding')
      html.style.removeProperty('--rw-speed')
      html.style.removeProperty('--rw-x')
      play('clunk')
      setPhase('play')
      setTimeout(() => setPhase(ph => (ph === 'play' ? 'idle' : ph)), 900)
    }
    stopRun.current = interrupt
    addEventListener('wheel', interrupt, { passive: true })
    addEventListener('touchstart', interrupt, { passive: true })
    addEventListener('keydown', interrupt)
    raf = requestAnimationFrame(frame)
  }

  useEffect(() => () => stopRun.current?.(), [])

  return (
    <>
    <div className="scroll-deck" role="group" aria-label="Page position">
      <button type="button" className={`rw mono ${phase === 'rew' ? 'on' : ''}`} onClick={rewind} aria-label="Rewind to the top">
        ◀◀ REW
      </button>
      <div className="track">
        <span className="head" ref={head} aria-hidden="true" />
        {marks.map(m => (
          <button key={m.label} type="button" className="mark" style={{ left: `${m.at * 100}%` }}
            onClick={() => jump(m)} aria-label={`Jump to ${m.label}`} title={m.label} />
        ))}
      </div>
      <span className="tc mono" ref={tc} aria-hidden="true">00:00:00:00</span>
    </div>
    <VhsRewind phase={phase} ref={counter} />
    </>
  )
}
