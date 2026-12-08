import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { reducedMotion } from '../lib/motion'
import { play } from '../lib/sound'

interface Mark { label: string; at: number; el: HTMLElement }

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')

/** A tape counter pinned to the bottom of the page: the playhead follows the scroll position and
 * the rewind button plays the page back to the top with a VHS rewind effect. */
export function ScrollDeck({ length = 180 }: { length?: number }) {
  const head = useRef<HTMLSpanElement>(null)
  const tc = useRef<HTMLSpanElement>(null)
  const [rewinding, setRewinding] = useState(false)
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

  function rewind() {
    play('whirr', 0.9)
    if (reducedMotion()) return scrollTo({ top: 0 })
    setRewinding(true)
    document.documentElement.classList.add('rewinding')
    scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => {
      document.documentElement.classList.remove('rewinding')
      setRewinding(false)
    }, 900)
  }

  return (
    <div className="scroll-deck" role="group" aria-label="Page position">
      <button type="button" className={`rw mono ${rewinding ? 'on' : ''}`} onClick={rewind} aria-label="Rewind to the top">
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
  )
}
