import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Reels } from '../components/Reels'
import { RewoundText } from '../components/RewoundText'
import { FAQ } from '../content'

const slug = (q: string) => q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const tc = (i: number) => `00:${String(Math.floor(i * 17 / 60)).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}`

export function Faq() {
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return FAQ.map((f, i) => ({ f, i })).filter(({ f }) => words.every(w => `${f[0]} ${f[1]}`.toLowerCase().includes(w)))
  }, [q])
  return (
    <section className="page narrow faq-page">
      <p className="rec mono"><Reels size={28} /> INDEX</p>
      <RewoundText text="Questions, rewound" accentLast />
      <p className="lede">Straight answers about what Rewind keeps, what it never keeps, and what it costs your laptop.</p>
      <label className="faq-search">
        <span className="mono" aria-hidden="true">{'◀◀'}</span>
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search the questions…" aria-label="Search the questions" />
      </label>
      <div className="faq faq-tape">
        {shown.map(({ f: [question, answer], i }) => (
          <details key={question} id={slug(question)}>
            <summary><span className="faq-tc mono">{tc(i)}</span>{question}</summary>
            <p className="muted">{answer}</p>
          </details>
        ))}
        {shown.length === 0 && <p className="muted">Nothing on the tape for that. Try fewer words.</p>}
      </div>
      <p className="muted">
        Want to see the privacy guard for yourself? <Link to="/try">Try it on your own screenshot</Link>.
        Something else? See <Link to="/security">Security</Link> or the <Link to="/privacy">privacy policy</Link>.
      </p>
    </section>
  )
}
