import type { ReactNode } from 'react'
import { TapeNoise } from './TapeNoise'

/** The top of every product page: a chapter timecode, a glitching title and tape dust behind it. */
export function PageHero({ chapter, tc, title, children }: { chapter: string; tc: string; title: string; children?: ReactNode }) {
  return (
    <section className="page-hero">
      <TapeNoise density={0.6} />
      <div className="wrap">
        <p className="chapter mono">
          <span className="rec-dot" aria-hidden="true" /> {chapter} <span className="faint">· TC {tc}</span>
        </p>
        <h1 className="glitch" data-text={title}>{title}</h1>
        {children && <div className="lede">{children}</div>}
      </div>
    </section>
  )
}
