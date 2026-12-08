import { useEffect, useState } from 'react'
import { useSeen } from '../lib/motion'

/** Text whose numbers spin up from zero the first time it comes into view ("55% → 100%", "0.3 s").
 * The real figure is always in the page text (hidden from sight while the digits spin), and a timer
 * makes sure it lands even where animation frames never run, such as a background tab. */
export function Count({ text, ms = 1400 }: { text: string; ms?: number }) {
  const [ref, seen] = useSeen<HTMLSpanElement>()
  const [t, setT] = useState(seen ? 1 : 0)
  useEffect(() => {
    if (!seen || t === 1) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms)
      setT(p === 1 ? 1 : 1 - Math.pow(1 - p, 3))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const land = setTimeout(() => setT(1), ms + 50)
    return () => { cancelAnimationFrame(raf); clearTimeout(land) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen])
  if (t === 1) return <span ref={ref}>{text}</span>
  const shown = text.replace(/\d+(\.\d+)?/g, m => (Number(m) * t).toFixed(m.split('.')[1]?.length ?? 0))
  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  )
}
