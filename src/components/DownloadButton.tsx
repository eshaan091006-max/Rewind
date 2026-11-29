import { config } from '../config'

/** The one download button: a link to the installer, or an honest disabled state when none is set. */
export function DownloadButton({ primary = true }: { primary?: boolean }) {
  const cls = `btn ${primary ? 'primary' : ''}`
  if (!config.downloadUrl)
    return (
      <button type="button" className={cls} disabled>
        Download coming soon
      </button>
    )
  return (
    <a className={cls} href={config.downloadUrl}>
      <WindowsGlyph /> Download for Windows
    </a>
  )
}

function WindowsGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d="M0 2.3 6.5 1.4v6.2H0zM7.3 1.3 16 0v7.6H7.3zM0 8.4h6.5v6.2L0 13.7zM7.3 8.4H16V16l-8.7-1.2z" />
    </svg>
  )
}
