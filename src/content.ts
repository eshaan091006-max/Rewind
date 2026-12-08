/** Copy shared by the product pages. Every number here comes from the evaluation suite. */

export const STEPS = [
  { tc: '00:00:00', title: 'Capture', body: 'Every few seconds Rewind keeps a picture of the screen you are using. Unchanged screens are skipped.' },
  { tc: '00:00:01', title: 'Read', body: "The text on screen is read on your laptop, by Windows' built-in OCR or Tesseract." },
  { tc: '00:00:01', title: 'Hide secrets', body: 'Passwords, OTPs, card numbers and API keys are blacked out before anything is written to disk.' },
  { tc: 'any time', title: 'Search', body: 'Describe what you saw, in your own words and times, and jump straight to that moment.' },
]

export const FEATURES = [
  ['Search by meaning', '"that python crash" finds a screen that said Traceback ... KeyError, with no words in common.'],
  ['Search with time', '"yesterday afternoon", "last tuesday", "in the last 2 hours" narrow the search for you.'],
  ['A timeline you can scrub', 'Step frame by frame through any day, with every app and every search match marked.'],
  ['Works offline', 'Reading, searching and the search model all run on your laptop. No account, no cloud.'],
  ['Light on your laptop', 'About 0.3 seconds of work per new screen. Screens that have not changed are skipped after a quick check.'],
  ['You stay in control', 'Pause from the tray, exclude apps and sites, choose how long history is kept, delete it all.'],
]

export const COMPARE: [string, string, string, string, string][] = [
  ['Runs on a regular laptop', 'No: Copilot+ PCs only', 'Yes', 'Yes', 'Yes'],
  ['Text from any app', 'Yes', 'Web titles and URLs only', 'Only if you remembered', 'Yes'],
  ['Search by meaning', 'Yes', 'No', 'No', 'Yes'],
  ['Hides secrets before saving', 'Added in its 2025 rework', 'Not applicable', 'No', 'Yes'],
  ['Open and auditable', 'No', 'Depends on the browser', 'Not applicable', 'Yes'],
]

export const FAQ = [
  ['Does Rewind upload anything?', 'No. Screenshots, text and the search index are encrypted and stay on your laptop, and Rewind works with the network switched off. The only time it goes online by itself is a once-a-day check on GitHub for a new version, which sends nothing about you or your history.'],
  ['Is it safe to leave running?', "Rewind never captures private browser windows, banking sites, password managers or secret files, and blacks out passwords, OTPs, card numbers and API keys before saving. In our tests that caught 96% to 100% of planted secrets, so for anything you'd never want saved, pause it first."],
  ['Does it record my passwords?', "Password managers and private windows are never captured. A password you can see on screen (\"Password: hunter2\") is blacked out before saving, and password boxes show dots anyway. Try the guard on your own screenshot on the Try it page."],
  ['Will it slow my laptop down?', 'It does about 0.3 seconds of work when your screen changes, and screens that have not changed are skipped after a quick check. Pause it from the tray whenever you need every bit of speed.'],
  ['How much disk space does it use?', 'It depends on how much your screen changes, because unchanged screens are never saved. Screens older than 14 days are shrunk to about a third of their size, history older than 30 days is deleted, and you can change both. Settings › Health shows exactly how much it uses.'],
  ['Can I delete things?', 'Yes. Forget the last 5, 15 or 60 minutes from the tray, keep some apps for less time, or delete all of your history in Settings.'],
  ['Can someone else on my laptop see my history?', "It's encrypted with a key Windows keeps for your user account, so other accounts can't read it. Anyone signed in as you can open Rewind, so lock your laptop when you step away (Rewind pauses itself while it's locked)."],
  ['How is this different from Microsoft Recall?', 'Recall needs a Copilot+ PC; Rewind runs on an everyday Windows 10 or 11 laptop. Rewind is open and auditable, and it was tested in the open. See the full comparison.'],
  ['How does Rewind update?', 'It checks GitHub once a day and only installs an update whose checksum is signed with our release key, so a hijacked download page alone cannot push one to you.'],
  ['What does it cost?', 'Rewind is free during the beta. A Pro plan is planned; its price is being set by our market survey.'],
  ['Which computers does it run on?', 'Windows 10 or 11, 64-bit, with 8 GB of RAM. No graphics card or AI chip needed.'],
  ['How do I uninstall it?', 'Windows Settings → Apps → Installed apps → Rewind → Uninstall. You choose whether to keep or delete your saved history.'],
]

/** Measured by the evaluation suite (evaluation/results), not estimated. */
export const NUMBERS = [
  { value: '96.3%', label: 'of planted secrets blacked out', note: '154 of 160, on screens the rules were never tuned on' },
  { value: '0', label: 'secrets leaked into saved text', note: 'in the same held-out test' },
  { value: '0.8%', label: 'false alarms', note: '2 of 239 harmless look-alikes hidden' },
  { value: '93%', label: 'found in the top 5', note: 'searching by meaning, 43 real questions' },
  { value: '0.3 s', label: 'of work per new screen', note: 'read, guard, encrypt and index, on a regular laptop' },
]

/** The release on GitHub. Update with each release (the checksum is the published .sha256). */
export const RELEASE = {
  version: '0.4.1',
  date: '8 December 2026',
  file: 'Rewind-Setup-0.4.1.exe',
  sizeMb: 231,
  sha256: 'f7c5a103536bc9a54a65841a0894b801525ec5a9a951d9fae4f7e818e99fb218',
  page: 'https://github.com/eshaan091006-max/Rewind/releases',
}

export const CHANGELOG: { version: string; date: string; items: string[]; next?: boolean }[] = [
  { version: '0.4.1', date: '8 Dec 2026', items: [
    'Choose what to record: everything, only the apps you pick, or one window, even while it is behind others',
    'Theme, colour, text size and language change straight away, without a restart',
    'Pauses itself before the disk fills up, keeps a daily encrypted backup of your history, and repairs a damaged one on start',
    'Games and videos are saved at most once a minute, and a size cap (10 GB by default) keeps history from filling your disk',
    'Far fewer wrong black boxes on photos, games, version numbers and links, and keys inside links are now hidden',
    'Chats stay out of the Recent list you see when Rewind opens',
  ] },
  { version: '0.4.0', date: '5 Dec 2026', items: [
    'Rewind Pro, unlocked with an offline licence key',
    'Settings in five pages, and a command palette',
    'A new installer that updates in place and uninstalls cleanly',
    'Updates must be signed with our release key',
  ] },
  { version: '0.3.0', date: '30 Nov 2026', items: [
    'Meeting memory: calls transcribed on your laptop',
    'Search by picture, and pick up where you left off',
    'Daily notes for Obsidian or Notion, and clipboard history with privacy rules',
    'Hindi and Marathi, a health page, and a browser extension for page addresses',
  ] },
  { version: '0.2.0', date: '29 Nov 2026', items: ['Reveal what was blacked out, screen recording and voice commands'] },
  { version: '0.1.0', date: '29 Nov 2026', items: ['The first installer: capture, read, hide secrets, search'] },
]

/** Quotes from people who said yes to being quoted. Empty: the section stays hidden. */
export const QUOTES: { text: string; who: string }[] = []

export const TICKER = ['Nothing leaves your laptop', 'Search by meaning', 'Secrets blacked out before saving', 'Works offline', 'No account', 'Rewind anything']
