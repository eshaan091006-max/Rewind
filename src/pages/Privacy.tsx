export function Privacy() {
  return (
    <section className="page narrow prose">
      <h1>Privacy</h1>
      <p className="lede">Short version: the app keeps everything on your laptop. This website collects nothing; our separate survey site collects only what you type into it.</p>

      <h2>The Rewind app</h2>
      <ul>
        <li>Screenshots, the text read from them and the search index are stored only on your laptop, encrypted with a key held by Windows.</li>
        <li>The app sends nothing to us or anyone else. It has no account, no analytics and no crash reporting. The search model is downloaded once, on first use.</li>
        <li>Private browser windows, banking sites, password managers and secret files are never captured. Passwords, OTPs, card numbers and API keys are blacked out before saving.</li>
        <li>You can pause it, exclude apps and sites, choose how long history is kept, or delete it all from Settings.</li>
      </ul>

      <h2>This website and the survey site</h2>
      <ul>
        <li><strong>Survey answers</strong> are stored anonymously in our database (Supabase, Mumbai region). They hold no name or email, and are used only to understand demand and set the price of Rewind Pro.</li>
        <li><strong>Waitlist emails</strong> are stored only if you tick the consent box. We use them once, to tell you when Rewind Pro is ready, and never share or sell them.</li>
        <li>Neither site uses cookies, ads or trackers. On the survey site your browser keeps an unfinished survey draft locally until you send it.</li>
      </ul>

      <h2>Deleting your data</h2>
      <p>To remove your email from the waitlist, contact the Rewind team and we'll delete it. Survey answers can't be traced back to you, so there is nothing personal to delete.</p>
      <p className="faint small">Last updated 29 November 2026.</p>
    </section>
  )
}
