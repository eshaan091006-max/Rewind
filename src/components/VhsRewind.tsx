import { forwardRef } from 'react'
import { createPortal } from 'react-dom'

export type RewindPhase = 'idle' | 'rew' | 'play'

/** What the screen looks like while the tape rewinds: rolling tracking bands, scanlines, the
 * VCR's on-screen display and a counter running backwards. The page under it is really scrolling. */
export const VhsRewind = forwardRef<HTMLSpanElement, { phase: RewindPhase }>(function VhsRewind({ phase }, counter) {
  if (phase === 'idle' || typeof document === 'undefined') return null
  return createPortal(
    <div className={`vhs-rw ${phase}`} aria-hidden="true">
      <div className="vhs-rw-lines" />
      <div className="vhs-rw-band b1" />
      <div className="vhs-rw-band b2" />
      <div className="vhs-rw-band b3" />
      <div className="vhs-rw-osd mono">
        {phase === 'rew' ? <><span className="vhs-rw-blink">{'◀◀'}</span> REW</> : <>{'▶'} PLAY</>}
      </div>
      <div className="vhs-rw-osd right mono">SP <span ref={counter}>0:00:00</span></div>
    </div>,
    document.body,
  )
})
