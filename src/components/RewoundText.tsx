import { Fragment } from 'react'

/** A heading that arrives the way a tape rewinds: last letter first, each torn in from the right.
 * The last word can be picked out in amber. The text reads normally to screen readers. */
export function RewoundText({ text, as: Tag = 'h1', className = '', accentLast = false, step = 22 }: {
  text: string
  as?: 'h1' | 'h2'
  className?: string
  accentLast?: boolean
  step?: number
}) {
  const words = text.split(' ')
  const total = text.replace(/ /g, '').length
  let i = 0
  return (
    <Tag className={`rewound glitch ${className}`} data-text={text}>
      {words.map((w, wi) => (
        <Fragment key={wi}>
          <span className={`rw-word ${accentLast && wi === words.length - 1 ? 'rw-accent' : ''}`}>
            {[...w].map(ch => {
              const n = i++
              return <span className="rw-ch" key={n} style={{ ['--d' as string]: `${(total - n) * step}ms` }}>{ch}</span>
            })}
          </span>
          {wi < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  )
}
