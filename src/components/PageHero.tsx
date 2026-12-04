import type { ReactNode } from 'react'
import { RewoundText } from './RewoundText'
import { TapeNoise } from './TapeNoise'

/** The top of every chapter page: a chapter timecode, the title rewinding in, the chapter code
 * huge and hollow behind it, and tape dust drifting through. */
export function PageHero({ chapter, tc, title, children }: { chapter: string; tc: string; title: string; children?: ReactNode }) {
  const code = chapter.match(/SIDE\s+([A-Z]\d)/)?.[1] ?? ''
  return (
    <section className="page-hero">
      <TapeNoise density={0.6} />
      {code && <span className="hero-code mono" aria-hidden="true">{code}</span>}
      <div className="wrap">
        <p className="chapter mono">
          <span className="rec-dot" aria-hidden="true" /> {chapter} <span className="faint">· TC {tc}</span>
        </p>
        <RewoundText text={title} accentLast />
        {children && <div className="lede">{children}</div>}
      </div>
    </section>
  )
}
