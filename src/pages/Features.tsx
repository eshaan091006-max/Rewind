import { PageHero } from '../components/PageHero'
import { useReveal } from '../lib/motion'
import { NextChapter } from './HowItWorks'

type Group = { title: string; lede: string; items: [string, string][] }

const GROUPS: Group[] = [
  {
    title: 'Find it',
    lede: 'Describe what you saw, or ask about it.',
    items: [
      ['Search by meaning', 'Type "that python crash" and find the screen that said Traceback ... KeyError.'],
      ['Ask Rewind', 'Ask "when is the project review?" and get the exact line from your screen that answers it, with the moment it came from.'],
      ['AI answers (experimental)', 'Optionally, a small language model running on your PC writes a one-line answer from those moments. It is often wrong, so the line from your screen is always shown under it.'],
      ['Ctrl+Alt+R from anywhere', 'Rewind opens with the search box ready, whatever app you are in.'],
      ['Filters and stars', 'Limit a search to one app or a few days; star moments to find them again.'],
      ['Scrub full screen', 'Ctrl+Alt+Z and scroll to rewind your screen like a tape.'],
      ['Search by picture', 'Describe how a screen looked, like "a video player" or "a chat", and find it. An optional image model runs on your PC.'],
      ['What was said in calls', 'Meeting memory writes down Zoom, Teams, Meet and Discord calls on your PC, so "what did they say about the deadline" finds the line. Only the text is kept.'],
      ['Clipboard history', 'Everything you copied, searchable with Ctrl+Shift+V. Copies from password managers are never kept.'],
    ],
  },
  {
    title: 'Understand your time',
    lede: 'Estimated from when your screen changed. Nothing leaves your PC.',
    items: [
      ['My day', 'Time per app, activity (coding, studying, chatting...) and site, hour by hour.'],
      ['Noticed on screen', 'Deadlines, to-dos and meetings you saw, each linked to its moment.'],
      ['Weekly wrap', 'Your longest focus session, busiest day, top apps and what you searched for.'],
      ['Time-lapse', 'A whole day as a one-minute video, from the already-redacted screenshots.'],
      ['Daily notes', 'Each day written as a Markdown note in your Obsidian vault or any folder: time per app, starred moments, what was said in meetings.'],
    ],
  },
  {
    title: 'Keep it private',
    lede: 'The privacy guard runs before anything is saved. These go further.',
    items: [
      ['Forget the last few minutes', 'One click (with a 10-second undo), or press Ctrl+Alt+P three times to forget 5 minutes and pause for an hour.'],
      ['Pauses by itself', 'While the screen is locked, the battery is low or the camera is on.'],
      ['Locked history', 'Windows Hello or a PIN before anyone at your unlocked laptop can browse it.'],
      ['Privacy map', 'Six weeks of how many secrets were blacked out and private windows skipped.'],
      ['Real addresses (optional)', 'A browser extension tells Rewind the page you are on, so banking sites are caught by address as well as title.'],
    ],
  },
  {
    title: 'Keep and share',
    lede: 'Your history is yours to move and use.',
    items: [
      ['Encrypted backup', 'The whole history in one file, locked with a passphrase, restorable on another PC.'],
      ['Every monitor', 'Capture each screen separately; a screen showing anything private is skipped.'],
      ['Select text on screenshots', 'Drag to copy words from any saved screen; links are clickable.'],
      ['Compare', 'See what changed in a window since the last time it was saved.'],
      ['Export with a note', 'A moment as a PDF or PNG, still blacked out, for a bug report or a friend.'],
      ['Screen recording', 'Record a video with a button or by saying "start recording".'],
      ['Pick up where you left off', 'Reopen the pages, files and apps you had open at any moment.'],
      ['Years in a few GB', 'Old screens are shrunk to about a third of their size with their text kept, and chat apps can be kept for less.'],
    ],
  },
  {
    title: 'Make it yours',
    lede: 'Comfortable to use, whoever you are.',
    items: [
      ['Command palette', 'Ctrl+K and type a few letters of anything Rewind can do.'],
      ['Light or dark', 'Follows Windows, with five highlight colours.'],
      ['Hindi and Marathi', 'The main window, tray and welcome screen in हिन्दी or मराठी.'],
      ['Larger text and keyboard access', 'Text up to 130%, every button reachable with Tab and named for screen readers.'],
      ['Health and updates', 'See disk use, errors and CPU cost at a glance, send a report with none of your history, and get verified updates.'],
    ],
  },
]

/** Rewind Pro features (see the Pricing page); everything else is free. */
const PRO = new Set(['Search by picture', 'What was said in calls', 'Daily notes'])

export function Features() {
  const root = useReveal<HTMLDivElement>()
  return (
    <div className="landing" ref={root}>
      <PageHero chapter="SIDE A3 · FEATURES" tc="00:01:30:00" title="Everything Rewind does">
        All of it runs on your PC. The few marked Pro are part of Rewind Pro; everything else is free.
      </PageHero>
      {GROUPS.map((g, gi) => (
        <section key={g.title} className="band feature-group" aria-labelledby={`fg-${g.title}`}>
          <div className="wrap reveal">
            <p className="side-label mono" aria-hidden="true">
              <span>SIDE {gi < 3 ? 'A' : 'B'}{(gi % 3) + 1}</span><span>{g.items.length} TRACKS</span>
            </p>
            <h2 id={`fg-${g.title}`}>{g.title}</h2>
            <p className="lede">{g.lede}</p>
            <ul className="feature-list">
              {g.items.map(([name, what], i) => (
                <li key={name} data-n={String(i + 1).padStart(2, '0')}>
                  <strong>{name}{PRO.has(name) && <span className="tag">Pro</span>}</strong><span>{what}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <NextChapter to="/security" label="Next: Security" />
    </div>
  )
}
