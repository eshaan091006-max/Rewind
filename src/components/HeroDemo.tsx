import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { EXAMPLES, findMoment, MOMENTS } from '../lib/demo'
import type { Moment } from '../lib/demo'
import { reducedMotion } from '../lib/motion'
import { play } from '../lib/sound'
import { VhsScreen } from './VhsScreen'

/** The hero's working demo: describe something, and the monitor rewinds the demo tape to it.
 * Left alone, it types the example searches itself. */
export function HeroDemo({ autoplay = true }: { autoplay?: boolean }) {
  const [query, setQuery] = useState(EXAMPLES[0])
  const [moment, setMoment] = useState<Moment | null>(MOMENTS[0])
  const [seek, setSeek] = useState(0)
  const [status, setStatus] = useState(`Found 22:53, Fri 04 Dec: ${MOMENTS[0].caption}`)
  const touched = useRef(false)
  const box = useRef<HTMLDivElement>(null)

  function search(q: string) {
    const m = findMoment(q)
    setMoment(m)
    setSeek(n => n + 1)
    setStatus(m ? `Found ${m.when.slice(0, 5)}, ${m.day.toLowerCase().replace(/^\w|\s\w/g, c => c.toUpperCase())}: ${m.caption}`
      : 'Nothing on the demo tape matches that. Your own tape will know more: try one of the examples.')
  }

  // Autoplay: type each example, search it, wait, next. Stops for good once you touch it.
  useEffect(() => {
    if (!autoplay || reducedMotion()) return
    let cancelled = false
    let timer = 0
    let visible = true
    const io = typeof IntersectionObserver !== 'undefined' && box.current
      ? new IntersectionObserver(([e]) => { visible = e.isIntersecting }) : null
    if (io && box.current) io.observe(box.current)
    const wait = (ms: number) => new Promise<void>(r => { timer = window.setTimeout(r, ms) })
    ;(async () => {
      await wait(5200)
      for (let i = 1; !cancelled; i = (i + 1) % EXAMPLES.length) {
        while (!visible && !cancelled) await wait(500)
        if (touched.current || cancelled) return
        const target = EXAMPLES[i]
        for (let n = 0; n <= target.length; n++) {
          if (touched.current || cancelled) return
          setQuery(target.slice(0, n))
          await wait(38 + Math.random() * 60)
        }
        await wait(260)
        if (touched.current || cancelled) return
        search(target)
        await wait(5600)
      }
    })()
    return () => {
      cancelled = true
      clearTimeout(timer)
      io?.disconnect()
    }
  }, [autoplay])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    touched.current = true
    play('whirr', 0.9)
    search(query)
  }

  return (
    <div className="demo" ref={box}>
      <form className="demo-search" role="search" onSubmit={submit}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        <input type="search" aria-label="Describe what you saw" value={query} spellCheck={false}
          placeholder="Describe what you saw…"
          onFocus={() => { touched.current = true }}
          onChange={e => { touched.current = true; setQuery(e.target.value) }} />
        <button type="submit" className="demo-go mono">{'◀◀'} REWIND</button>
      </form>
      <VhsScreen moment={moment} seek={seek} />
      <div className="demo-foot">
        <p role="status" className="demo-status mono">{status}</p>
        <div className="demo-chips" aria-label="Example searches">
          {EXAMPLES.map(x => (
            <button type="button" key={x} className="chip" onClick={() => { touched.current = true; setQuery(x); search(x) }}>{x}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
