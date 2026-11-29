import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { joinWaitlist, submitResponse } from '../lib/data'
import {
  FEATURES, FREQUENCIES, MODELS, OSES, parseRupees, ROLES, SAFEGUARDS, STEPS, TRUSTS, validateStep, WORKAROUNDS,
  type Answers, type PriceAnswers, type Score, type Step,
} from '../lib/survey'
import './survey.css'

const DRAFT_KEY = 'rewind-market-draft'
const PRICE_FIELDS: [keyof PriceAnswers, string, string][] = [
  ['tooCheap', "So cheap you'd doubt its quality", 'too-cheap'],
  ['bargain', 'A bargain: a great buy for the money', 'bargain'],
  ['expensive', "Getting expensive, but you'd still consider it", 'expensive'],
  ['tooExpensive', 'Too expensive to consider at all', 'too-expensive'],
]
type PriceText = Record<keyof PriceAnswers, string>
interface Draft {
  step: Step
  answers: Partial<Answers>
  hoursText: string
  priceText: PriceText
}
const emptyDraft: Draft = {
  step: 1,
  answers: { workarounds: [], safeguards: [], topFeatures: [], comment: '' },
  hoursText: '',
  priceText: { tooCheap: '', bargain: '', expensive: '', tooExpensive: '' },
}

function loadDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null')
    return saved && typeof saved === 'object' ? { ...emptyDraft, ...saved } : emptyDraft
  } catch {
    return emptyDraft
  }
}

function saveDraft(d: Draft | null) {
  try {
    if (d) localStorage.setItem(DRAFT_KEY, JSON.stringify(d))
    else localStorage.removeItem(DRAFT_KEY)
  } catch {
    /* private mode or blocked storage: the survey still works, it just won't survive a reload */
  }
}

export function Survey() {
  const [draft, setDraft] = useState<Draft>(loadDraft)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const sending = useRef(false)
  const card = useRef<HTMLDivElement>(null)
  const stepLabel = useRef<HTMLParagraphElement>(null)
  // After a render, move focus where a keyboard or screen-reader user needs it next.
  const focusNext = useRef<'error' | 'step' | null>(null)
  useEffect(() => {
    if (focusNext.current === 'error') card.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    else if (focusNext.current === 'step') stepLabel.current?.focus()
    focusNext.current = null
  })
  const location = useLocation()
  const { step, answers: a } = draft

  useEffect(() => {
    if (status !== 'sent') saveDraft(draft)
  }, [draft, status])

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView?.()
  }, [location.hash])

  const set = (patch: Partial<Answers>) => setDraft(d => ({ ...d, answers: { ...d.answers, ...patch } }))
  const toggle = (key: 'workarounds' | 'safeguards' | 'topFeatures', value: string) =>
    set({ [key]: (a[key] ?? []).includes(value) ? (a[key] ?? []).filter(v => v !== value) : [...(a[key] ?? []), value] })

  /** Answers with the typed-in numbers parsed, ready to validate. */
  function withNumbers(d: Draft): Partial<Answers> {
    const hours = d.hoursText.trim() === '' ? undefined : Number(d.hoursText)
    const parsed = Object.fromEntries(PRICE_FIELDS.map(([k]) => [k, parseRupees(d.priceText[k])]))
    const price = Object.values(parsed).every(v => v !== null) ? (parsed as unknown as PriceAnswers) : undefined
    return { ...d.answers, hours, price }
  }

  function goNext() {
    const e = validateStep(step, withNumbers(draft))
    setErrors(e)
    if (Object.keys(e).length === 0) {
      setDraft(d => ({ ...d, step: (step + 1) as Step }))
      window.scrollTo?.({ top: 0 })
      focusNext.current = 'step'
    } else {
      focusNext.current = 'error'
    }
  }

  async function send() {
    if (sending.current) return
    const full = withNumbers(draft)
    const e = validateStep(5, full)
    setErrors(e)
    if (Object.keys(e).length) {
      focusNext.current = 'error'
      return
    }
    sending.current = true
    setStatus('sending')
    const result = await submitResponse(full as Answers)
    sending.current = false
    if (result.ok) {
      setStatus('sent')
      saveDraft(null)
    } else {
      setStatus('failed')
    }
  }

  return (
    <div className="survey page narrow">
      <p className="eyebrow-time mono">REC · market survey</p>
      <h1>Help us shape Rewind</h1>
      <p className="lede">
        Three minutes, five short steps. We ask only for your opinions, never anything Rewind would save, and
        no name.
      </p>

      {status === 'sent' ? (
        <div className="card thanks" role="status">
          <h2>Thank you</h2>
          <p>Your answers are in. They decide what Rewind Pro will cost and what it does first.</p>
          <p className="muted">Want to hear when Pro is ready? Join the waitlist below.</p>
        </div>
      ) : (
        <div className="card survey-card" ref={card}>
          <div className="progress" aria-hidden="true">
            {STEPS.map(s => (
              <span key={s} className={s < step ? 'done' : s === step ? 'now' : ''} />
            ))}
          </div>
          <p className="step-count mono" tabIndex={-1} ref={stepLabel}>Step {step} of 5</p>

          {step === 1 && (
            <>
              <Choice legend="Which describes you best?" name="role" options={ROLES} value={a.role} onPick={v => set({ role: v })} error={errors.role} />
              <Choice legend="Which laptop do you use most?" name="os" options={OSES} value={a.os} onPick={v => set({ os: v })} error={errors.os} />
              <div className="field">
                <label htmlFor="hours">Hours a day on a laptop, roughly</label>
                <input id="hours" type="number" inputMode="numeric" min={0} max={16} value={draft.hoursText}
                  aria-invalid={errors.hours ? true : undefined} aria-describedby={errors.hours ? 'hours-error' : undefined}
                  onChange={ev => setDraft(d => ({ ...d, hoursText: ev.target.value }))} />
                {errors.hours && <p className="error" id="hours-error">{errors.hours}</p>}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <Choice legend="How often can't you find something you saw on your screen earlier?" name="frequency" options={FREQUENCIES} value={a.frequency} onPick={v => set({ frequency: v })} error={errors.frequency} />
              <Checks legend="What do you do when that happens?" hint="Pick all that apply." name="workarounds" options={WORKAROUNDS} values={a.workarounds ?? []} onToggle={v => toggle('workarounds', v)} error={errors.workarounds} />
              <ScoreRow legend="How much does it cost you when you can't find it?" low="Barely matters" high="Wastes real time" name="painScore" value={a.painScore} onPick={v => set({ painScore: v })} error={errors.painScore} />
            </>
          )}

          {step === 3 && (
            <>
              <Choice legend="Would you let an app keep a private, searchable memory of your screen if everything stayed on your laptop?" name="trust" options={TRUSTS} value={a.trust} onPick={v => set({ trust: v })} error={errors.trust} />
              <Checks legend="Which safeguards would matter most to you?" hint="Pick all that apply." name="safeguards" options={SAFEGUARDS} values={a.safeguards ?? []} onToggle={v => toggle('safeguards', v)} error={errors.safeguards} />
            </>
          )}

          {step === 4 && (
            <fieldset className="field" aria-describedby={errors.price ? 'price-error' : undefined}>
              <legend>Imagine Rewind Pro as a one-year licence. At what price would it be…</legend>
              <div className="prices">
                {PRICE_FIELDS.map(([key, label, id]) => (
                  <div className="price" key={key}>
                    <label htmlFor={`price-${id}`}>{label}</label>
                    <div className="rupee">
                      <span aria-hidden="true">₹</span>
                      <input id={`price-${id}`} inputMode="numeric" autoComplete="off" value={draft.priceText[key]}
                        aria-invalid={errors.price ? true : undefined} aria-describedby={errors.price ? 'price-error' : undefined}
                        onChange={ev => setDraft(d => ({ ...d, priceText: { ...d.priceText, [key]: ev.target.value } }))} />
                    </div>
                  </div>
                ))}
              </div>
              {errors.price && <p className="error" id="price-error">{errors.price}</p>}
            </fieldset>
          )}

          {step === 5 && (
            <>
              <Choice legend="How would you rather pay for an app like this?" name="model" options={MODELS} value={a.model} onPick={v => set({ model: v })} error={errors.model} />
              <ScoreRow legend="How likely are you to use Rewind if it were free?" low="Not at all" high="Definitely" name="useIfFree" value={a.useIfFree} onPick={v => set({ useIfFree: v })} error={errors.useIfFree} />
              <ScoreRow legend="How likely are you to pay your bargain price for Pro?" low="Not at all" high="Definitely" name="payAtBargain" value={a.payAtBargain} onPick={v => set({ payAtBargain: v })} error={errors.payAtBargain} />
              <Checks legend="Which features matter most?" hint="Pick up to 3." name="topFeatures" options={FEATURES} values={a.topFeatures ?? []} onToggle={v => toggle('topFeatures', v)} error={errors.topFeatures} />
              <div className="field">
                <label htmlFor="comment">Anything else? <span className="faint">(optional)</span></label>
                <textarea id="comment" aria-invalid={errors.comment ? true : undefined} aria-describedby={errors.comment ? 'comment-error' : undefined} rows={3} maxLength={1200} value={a.comment ?? ''} onChange={ev => set({ comment: ev.target.value })} />
                {errors.comment && <p className="error" id="comment-error">{errors.comment}</p>}
              </div>
            </>
          )}

          <div className="actions">
            {step > 1 && (
              <button type="button" className="btn" onClick={() => setDraft(d => ({ ...d, step: (step - 1) as Step }))}>
                Back
              </button>
            )}
            {step < 5 ? (
              <button type="button" className="btn primary" onClick={goNext}>Next</button>
            ) : (
              <button type="button" className="btn primary" onClick={send} disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send answers'}
              </button>
            )}
          </div>
          {status === 'failed' && (
            <p className="error" role="alert">Couldn't send your answers. Check your connection and try again.</p>
          )}
        </div>
      )}

      <Waitlist />
    </div>
  )
}

function Fieldset({ legend, hint, error, children }: { legend: string; hint?: string; error?: string; children: ReactNode }) {
  const errorId = useId()
  return (
    <fieldset className="field" aria-describedby={error ? errorId : undefined}>
      <legend>{legend}</legend>
      {hint && <p className="hint">{hint}</p>}
      {children}
      {error && <p className="error" id={errorId}>{error}</p>}
    </fieldset>
  )
}

function Choice<T extends string>(p: { legend: string; name: string; options: [T, string][]; value?: T; onPick: (v: T) => void; error?: string }) {
  return (
    <Fieldset legend={p.legend} error={p.error}>
      <div className="options">
        {p.options.map(([value, label]) => (
          <label key={value} className="option">
            <input aria-invalid={p.error ? true : undefined} type="radio" name={p.name} checked={p.value === value} onChange={() => p.onPick(value)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </Fieldset>
  )
}

function Checks(p: { legend: string; hint: string; name: string; options: string[]; values: string[]; onToggle: (v: string) => void; error?: string }) {
  return (
    <Fieldset legend={p.legend} hint={p.hint} error={p.error}>
      <div className="options">
        {p.options.map(label => (
          <label key={label} className="option">
            <input aria-invalid={p.error ? true : undefined} type="checkbox" name={p.name} checked={p.values.includes(label)} onChange={() => p.onToggle(label)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </Fieldset>
  )
}

function ScoreRow(p: { legend: string; low: string; high: string; name: string; value?: Score; onPick: (v: Score) => void; error?: string }) {
  return (
    <Fieldset legend={p.legend} error={p.error}>
      <div className="scores">
        {([1, 2, 3, 4, 5] as Score[]).map(v => (
          <label key={v} className="score">
            <input aria-invalid={p.error ? true : undefined} type="radio" name={p.name} checked={p.value === v} onChange={() => p.onPick(v)} />
            <span>{v}</span>
          </label>
        ))}
      </div>
      <div className="score-ends faint"><span>{p.low}</span><span>{p.high}</span></div>
    </Fieldset>
  )
}

function Waitlist() {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const [busy, setBusy] = useState(false)

  async function join() {
    if (busy) return
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setMessage({ text: 'Enter a valid email address.', ok: false })
    if (!consent) return setMessage({ text: 'Tick the box so we can email you.', ok: false })
    setBusy(true)
    const r = await joinWaitlist(email, true)
    setBusy(false)
    if (r.ok) setMessage({ text: "You're on the list. We'll email you once, when Pro is ready.", ok: true })
    else if (r.error === 'duplicate') setMessage({ text: "You're already on the list.", ok: true })
    else setMessage({ text: "Couldn't add you. Check your connection and try again.", ok: false })
  }

  return (
    <section id="waitlist" className="card waitlist" aria-labelledby="waitlist-title">
      <h2 id="waitlist-title">Join the Rewind Pro waitlist</h2>
      <p className="muted">Pro is planned, not on sale. Leave your email and we'll write once, when it's ready.</p>
      <div className="field">
        <label htmlFor="wl-email">Your email</label>
        <input id="wl-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <label className="consent">
        <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
        <span>Email me when Rewind Pro is ready. Nothing else.</span>
      </label>
      <div className="actions">
        <button type="button" className="btn" onClick={join} disabled={busy}>Join the waitlist</button>
      </div>
      {message && <p className={message.ok ? 'ok' : 'error'} role="status">{message.text}</p>}
    </section>
  )
}
