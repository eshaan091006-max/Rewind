import { Fragment, useMemo, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Reels } from '../components/Reels'
import { RewoundText } from '../components/RewoundText'
import { FAQ } from '../content'

const slug = (q: string) => q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const tc = (i: number) => `00:${String(Math.floor(i * 17 / 60)).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}`
const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The text with every searched word wrapped in <mark>. */
function highlight(text: string, words: string[]): ReactNode {
  if (!words.length) return text
  const parts = text.split(new RegExp(`(${words.map(escape).join('|')})`, 'gi'))
  return parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : <Fragment key={i}>{p}</Fragment>))
}

export function Faq() {
  // The search lives in the address (/faq?q=delete), so a search can be shared as a link.
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const words = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q])
  const shown = useMemo(
    () => FAQ.map((f, i) => ({ f, i })).filter(({ f }) => words.every(w => `${f[0]} ${f[1]}`.toLowerCase().includes(w))),
    [words],
  )
  const search = (value: string) => setParams(value ? { q: value } : {}, { replace: true, preventScrollReset: true })

  return (
    <section className="page narrow faq-page">
      <p className="rec mono"><Reels size={28} /> INDEX</p>
      <RewoundText text="Questions, rewound" accentLast />
      <p className="lede">Straight answers about what Rewind keeps, what it never keeps, and what it costs your laptop.</p>
      <label className="faq-search">
        <span className="mono" aria-hidden="true">{'◀◀'}</span>
        <input type="search" value={q} onChange={e => search(e.target.value)} placeholder="Search the questions…" aria-label="Search the questions" />
      </label>
      <p className="sr-only" role="status">{q ? `${shown.length} of ${FAQ.length} questions match.` : ''}</p>
      <div className="faq faq-tape">
        {shown.map(({ f: [question, answer], i }) => (
          <details key={question} id={slug(question)} open={words.length > 0 && shown.length <= 3}>
            <summary><span className="faq-tc mono">{tc(i)}</span>{highlight(question, words)}</summary>
            <p className="muted">{highlight(answer, words)}</p>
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
