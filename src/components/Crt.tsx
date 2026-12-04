import type { PointerEvent } from 'react'

/** A screenshot on the same CRT as the home page's demo: bezel, scanlines, curved-glass glare that
 * follows the pointer, and on-screen labels like a camcorder. */
export function Crt({ src, alt, width, height, tl = '▶ PLAY', tr, bl, caption }: {
  src: string
  alt: string
  width: number
  height: number
  tl?: string
  tr?: string
  bl?: string
  caption?: string
}) {
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--px', `${((e.clientX - r.left) / r.width - 0.5) * 2}`)
    e.currentTarget.style.setProperty('--py', `${((e.clientY - r.top) / r.height - 0.5) * 2}`)
  }
  const leave = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--px', '0')
    e.currentTarget.style.setProperty('--py', '0')
  }
  return (
    <figure className="crt-figure">
      <div className="crt" onPointerMove={move} onPointerLeave={leave}>
        <div className="crt-glass crt-static" style={{ aspectRatio: `${width} / ${height}` }}>
          <img className="crt-img" src={src} width={width} height={height} loading="lazy" alt={alt} />
          <span className="crt-osd crt-osd-tl mono" aria-hidden="true">{tl}</span>
          {tr && <span className="crt-osd crt-osd-tr mono" aria-hidden="true"><span className="rec-dot" /> {tr}</span>}
          {bl && <span className="crt-osd crt-osd-bl mono" aria-hidden="true">{bl}</span>}
        </div>
      </div>
      {caption && <figcaption className="faint small">{caption}</figcaption>}
    </figure>
  )
}
