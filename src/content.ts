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
  ['Does Rewind upload anything?', 'No. Screenshots, text and the search index are encrypted and stay on your laptop. Rewind works with the network switched off.'],
  ['Is it safe to leave running?', "Rewind never captures private browser windows, banking sites, password managers or secret files, and blacks out passwords, OTPs, card numbers and API keys before saving. In our tests that caught 96% to 100% of planted secrets, so for anything you'd never want saved, pause it first."],
  ['Will it slow my laptop down?', 'It does about 0.3 seconds of work when your screen changes, and screens that have not changed are skipped after a quick check. Pause it from the tray whenever you need every bit of speed.'],
  ['What does it cost?', 'Rewind is free during the beta. A Pro plan is planned; its price is being set by our market survey.'],
  ['Which computers does it run on?', 'Windows 10 or 11, 64-bit, with 8 GB of RAM. No graphics card or AI chip needed.'],
  ['How do I uninstall it?', 'Windows Settings → Apps → Installed apps → Rewind → Uninstall. You choose whether to keep or delete your saved history.'],
]

export const TICKER = ['Nothing leaves your laptop', 'Search by meaning', 'Secrets blacked out before saving', 'Works offline', 'No account', 'Rewind anything']
