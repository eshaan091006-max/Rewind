export function Privacy() {
  return (
    <section className="page narrow prose">
      <h1>Privacy</h1>
      <p className="lede">
        Short version: the app keeps everything on your laptop and never sends your history anywhere. This website
        collects nothing; our separate survey site collects only what you type into it.
      </p>

      <h2>The Rewind app</h2>
      <ul>
        <li>Screenshots, the text read from them, the search index, call transcripts and clipboard history are stored only on your laptop, encrypted with a key held by Windows.</li>
        <li>It has no account, no analytics and no crash reporting. Nothing you see, type, copy or say is ever sent to us or anyone else.</li>
        <li>Private browser windows, banking sites, password managers and secret files are never captured. Passwords, OTPs, card numbers and API keys are blacked out before saving.</li>
        <li>You can pause it, exclude apps and sites, forget the last few minutes, choose how long history is kept, or delete it all from Settings.</li>
      </ul>

      <h2>Every connection the app makes</h2>
      <ul>
        <li><strong>Update check:</strong> once a day it asks GitHub whether a newer version of Rewind exists. The request carries nothing about you or your history. Updates are installed only if they carry our signature. You can turn the check off in Settings.</li>
        <li><strong>Optional models:</strong> if you turn on AI answers, search by picture or meeting memory, the model it needs is downloaded once from Hugging Face, and checked against a fixed checksum before it's used. The search model ships inside the installer, so search never needs the internet.</li>
        <li><strong>Browser tab link (optional):</strong> the extension talks only to Rewind on the same PC, never to the internet.</li>
        <li>That's all. Rewind works with the network switched off.</li>
      </ul>

      <h2>Meeting memory and clipboard history</h2>
      <ul>
        <li>Both are off until you turn them on.</li>
        <li>Meeting memory listens to your microphone and the call's audio only while a call app is in a call, shows a red badge while it does, and transcribes on your PC. Only the text is kept, never the audio. Please tell the people in the call; recording laws differ by place.</li>
        <li>Clipboard history never keeps copies that password managers mark as private, or anything that looks like a password, card number or key.</li>
      </ul>

      <h2>Rewind Pro</h2>
      <ul>
        <li>A Pro licence key is checked on your PC. It is never sent anywhere, and Pro needs no account.</li>
      </ul>

      <h2>This website and the survey site</h2>
      <ul>
        <li><strong>Survey answers</strong> are stored anonymously in our database (Supabase, Mumbai region). They hold no name or email, and are used only to understand demand and set the price of Rewind Pro.</li>
        <li><strong>Waitlist emails</strong> are stored only if you tick the consent box. We use them once, to tell you when Rewind Pro is ready, and never share or sell them.</li>
        <li>Neither site uses cookies, ads, trackers or third-party fonts. On the survey site your browser keeps an unfinished survey draft locally until you send it.</li>
        <li>Both sites are hosted on Vercel, which, like any web host, keeps standard server logs (such as IP addresses) for security and reliability.</li>
      </ul>

      <h2>Deleting your data</h2>
      <p>Everything the app keeps is on your laptop: delete it from Settings, or choose "Delete everything" when uninstalling. To remove your email from the waitlist, contact the Rewind team and we'll delete it. Survey answers can't be traced back to you, so there is nothing personal to delete.</p>
      <p className="faint small">Last updated 5 December 2026.</p>
    </section>
  )
}
