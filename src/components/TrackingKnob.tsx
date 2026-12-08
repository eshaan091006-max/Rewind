import { LEVELS, setVhsLevel, useVhs } from '../lib/vhs'
import { play } from '../lib/sound'

/** A VCR tracking dial in the corner: click to turn the VHS effects off, low, mid or max. */
export function TrackingKnob() {
  const level = useVhs()
  const next = () => { play('click'); setVhsLevel((level + 1) % LEVELS.length) }
  return (
    <button type="button" className="knob" onClick={next} aria-label={`VHS effects: ${LEVELS[level]}. Click to change.`}
      title="Tracking: how strong the VHS effects are">
      <span className="knob-dial" style={{ ['--turn' as string]: `${-120 + level * 80}deg` }} aria-hidden="true">
        <span className="knob-tick" />
      </span>
      <span className="knob-text mono" aria-hidden="true">
        <span className="faint">TRACKING</span>
        <strong>{LEVELS[level].toUpperCase()}</strong>
      </span>
    </button>
  )
}
