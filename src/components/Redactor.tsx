import { useState } from 'react'
import { useSeen } from '../lib/motion'

const LINES: { before: string; secret: string; tag: string; after?: string }[] = [
  { before: 'AX-HDFCBK: Your OTP is ', secret: '482913', tag: '[otp]', after: ' for Rs 799 at AMAZON.' },
  { before: 'Card number  ', secret: '4111 1111 1111 1111', tag: '[card]' },
  { before: 'wifi password: ', secret: 'chai-and-maggi-42', tag: '[password]' },
  { before: 'API_KEY=', secret: 'demo-not-a-real-key-7f3a9c41e2', tag: '[token]' },
]

// What a stored frame looks like on disk: Fernet tokens start with gAAAAA. Made up, not real data.
const CIPHER = [
  'gAAAAABnR8kQ2vXo1fWm9Lr0Tq7cYb3Ne5Hs8KdJ4uPz6AiG2xVw',
  'Zt0Mh5Rk9Qn2Ls7Df4Gj1Ba8Xc3Ve6Yu0Wi5Ot2Pr9Sy7Ua4Nb1Mc',
  'Ke8Lf3Jg6Hd1Sa9Qz4Xw7Ev2Rc5Tb0Yn8Um3Ik6Ol1Pj4Hg9Fd2S',
  'a7Qw0Ze3Xr6Ct9Vy2Bu5Ni8Mo1Lp4Kj7Hg0Fd3Sa6Qw9Ze2Xr5Ct',
]

/** A screen with secrets on it. As it scrolls in, black bars slam down over each one, the way
 * Rewind's privacy guard works before saving. The switch shows what actually reaches the disk. */
export function Redactor() {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [disk, setDisk] = useState(false)
  return (
    <div className={`redactor ${seen ? 'slam' : ''} ${disk ? 'disk' : ''}`} ref={ref}>
      <div className="redactor-bar mono">
        <span><span className="rec-dot" aria-hidden="true" /> {disk ? 'rewind.db + frames/2026-11-28/*.bin' : 'ON YOUR SCREEN · 19:22:04'}</span>
        <button type="button" className="redactor-toggle mono" aria-pressed={disk} onClick={() => setDisk(d => !d)}>
          {disk ? 'Back to the screen' : 'What reaches the disk →'}
        </button>
      </div>
      {disk ? (
        <div className="redactor-body cipher mono">
          <p className="faint small">Encrypted before it touches the disk (Fernet, AES-128 + HMAC). The secrets above were never written at all.</p>
          {CIPHER.map((c, i) => <p key={i} style={{ ['--i' as string]: i }}>{c}</p>)}
        </div>
      ) : (
        <div className="redactor-body mono">
          {LINES.map((l, i) => (
            <p key={i} style={{ ['--i' as string]: i }}>
              {l.before}
              <span className="secret">
                <span className="secret-text" aria-hidden={seen}>{l.secret}</span>
                <span className="bar" aria-hidden={!seen}>{l.tag}</span>
              </span>
              {l.after}
            </p>
          ))}
          <span className="stamp mono" aria-hidden="true">BLACKED OUT<br />BEFORE SAVING</span>
        </div>
      )}
    </div>
  )
}
