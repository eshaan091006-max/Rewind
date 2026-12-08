import { useState } from 'react'
import { CHANGELOG, RELEASE } from '../content'
import { play } from '../lib/sound'

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setDone(true)
      play('beep')
      window.setTimeout(() => setDone(false), 1600)
    } catch { /* clipboard blocked: the text is selectable anyway */ }
  }
  return (
    <button type="button" className="copy-btn mono" onClick={copy} aria-label={done ? 'Copied' : label}>
      {done ? '✓ COPIED' : 'COPY'}
    </button>
  )
}

/** The current release, its checksum, and how to check a download against it. */
export function ReleaseCard() {
  const check = `(Get-FileHash "$HOME\\Downloads\\${RELEASE.file}").Hash -eq '${RELEASE.sha256}'`
  return (
    <div className="release-card">
      <div className="release-head">
        <span className="release-tape mono">TAPE {RELEASE.version}</span>
        <span className="muted">{RELEASE.date} · {RELEASE.sizeMb} MB · Windows 10 and 11, 64-bit</span>
      </div>
      <p className="release-k mono">SHA-256 of {RELEASE.file}</p>
      <div className="release-code">
        <code>{RELEASE.sha256}</code>
        <CopyButton text={RELEASE.sha256} label="Copy the checksum" />
      </div>
      <details className="release-verify">
        <summary>Check your download is the real one</summary>
        <p className="muted">Paste this into PowerShell. It prints <strong>True</strong> if the file is exactly the one we published.</p>
        <div className="release-code">
          <code>{check}</code>
          <CopyButton text={check} label="Copy the PowerShell check" />
        </div>
      </details>
      <p className="muted small">
        After that, Rewind checks GitHub once a day, tells you when a new version is out, and only installs one
        signed with our release key. <a href={RELEASE.page}>All releases on GitHub</a>.
      </p>
    </div>
  )
}

/** What changed in each version, as tracks on a tape. */
export function Changelog() {
  return (
    <section className="changelog" aria-labelledby="changelog-h">
      <h2 id="changelog-h">What's new</h2>
      <ol className="tracks">
        {CHANGELOG.map(r => (
          <li key={r.version} className={r.next ? 'next' : ''}>
            <p className="track-head mono">
              <span className="track-v">{r.version}</span>
              <span className={r.next ? 'track-next' : 'faint'}>{r.next ? '● ' : ''}{r.date}</span>
            </p>
            <ul>{r.items.map(i => <li key={i}>{i}</li>)}</ul>
          </li>
        ))}
      </ol>
    </section>
  )
}
