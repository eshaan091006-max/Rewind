import { useEffect, useState } from 'react'
import { useSeen } from '../lib/motion'

/** Text whose numbers spin up from zero the first time it comes into view ("55% → 100%", "0.3 s"). */
export function Count({ text, ms = 1400 }: { text: string; ms?: number }) {
  const [ref, seen] = useSeen<HTMLSpanElement>()
  const [t, setT] = useState(seen ? 1 : 0)
  useEffect(() => {
    if (!seen || t === 1) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms)
      setT(1 - Math.pow(1 - p, 3))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen])
  const shown = t === 1 ? text : text.replace(/\d+(\.\d+)?/g, m => (Number(m) * t).toFixed(m.split('.')[1]?.length ?? 0))
  return (
    <span ref={ref} aria-label={text}>
      <span aria-hidden={t === 1 ? undefined : true}>{shown}</span>
    </span>
  )
}
