import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { NUMBERS, QUOTES } from '../content'
import { play } from '../lib/sound'
import { Count } from './Count'
import { Reels } from './Reels'

/** The evaluation's headline numbers, spinning up as they scroll into view. */
export function Numbers() {
  return (
    <section className="band numbers-x" aria-labelledby="numbers-h" data-chapter="Numbers">
      <div className="wrap">
        <p className="chapter mono reveal"><span className="rec-dot" aria-hidden="true" /> MEASURED, NOT PROMISED</p>
        <h2 id="numbers-h" className="reveal">The numbers from our tests.</h2>
        <ul className="numbers">
          {NUMBERS.map((n, i) => (
            <li key={n.label} className="reveal" style={{ ['--i' as string]: i }}>
              <strong className="num"><Count text={n.value} /></strong>
              <span className="num-label">{n.label}</span>
              <span className="num-note mono">{n.note}</span>
            </li>
          ))}
        </ul>
        <p className="reveal"><Link to="/security#how-we-tested">How we tested, and where Rewind still misses →</Link></p>
      </div>
    </section>
  )
}

/** A VCR: press the button, the cassette slides into the slot and the reel plays on the tube. */
export function ReelDeck() {
  const [state, setState] = useState<'out' | 'loading' | 'playing' | 'paused'>('out')
  const video = useRef<HTMLVideoElement>(null)
  const insert = () => {
    if (state !== 'out') return
    setState('loading')
    play('clunk')
    window.setTimeout(() => {
      setState('playing')
      void video.current?.play().catch(() => setState('paused'))
    }, 650)
  }
  const toggle = () => {
    const v = video.current
    if (!v || state === 'out' || state === 'loading') return
    if (v.paused) { void v.play(); setState('playing') } else { v.pause(); setState('paused') }
    play('click')
  }
  const eject = () => {
    video.current?.pause()
    if (video.current) video.current.currentTime = 0
    setState('out')
    play('clunk')
  }
  return (
    <section className="band reel-x" aria-labelledby="reel-h" data-chapter="Reel">
      <div className="wrap reel-grid">
        <div className="reveal">
          <p className="chapter mono"><span className="rec-dot" aria-hidden="true" /> THE 27-SECOND TAPE</p>
          <h2 id="reel-h">See it in 27 seconds.</h2>
          <p className="lede">The real app on our PC: searching a game by what was in it, blacking out a card number before it is saved, and scrubbing back through a day.</p>
          <div className="cta">
            {state === 'out'
              ? <button type="button" className="btn primary" onClick={insert}>{'▶'} Insert the tape</button>
              : <button type="button" className="btn" onClick={eject}>{'⏏'} Eject</button>}
          </div>
        </div>
        {/* The fade-in lives on a wrapper: React rewrites the player's own class on every state
            change, which would wipe the `in` class the scroll observer adds and hide the player. */}
        <div className="reveal">
        <div className={`vcr is-${state}`}>
          <div className="vcr-cassette" aria-hidden="true">
            <span className="vcr-label mono">REWIND · SP · 0:27</span>
            <span className="vcr-window"><Reels size={34} speed={state === 'playing' ? 1.4 : 0} /></span>
          </div>
          <div className="vcr-tube">
            <video ref={video} src="/reel/rewind-reel.mp4" poster="/reel/poster.jpg" preload="none" playsInline muted loop
              onClick={toggle} onEnded={() => setState('paused')} aria-label="Rewind's 27-second demo reel (no sound)" />
            {state === 'paused' && <span className="vcr-osd mono" aria-hidden="true">II PAUSE</span>}
            {state === 'playing' && <span className="vcr-osd mono play" aria-hidden="true">{'▶'} PLAY</span>}
          </div>
          <div className="vcr-deck" aria-hidden="true">
            <span className="vcr-slot" />
            <span className="vcr-led mono">{state === 'out' ? 'NO TAPE' : state === 'loading' ? 'LOADING' : state === 'playing' ? 'PLAY' : 'PAUSE'}</span>
          </div>
        </div>
        </div>
      </div>
    </section>
  )
}

/** What people said, written on cassette labels. Hidden until someone agrees to be quoted. */
export function Quotes() {
  if (QUOTES.length === 0) return null
  return (
    <section className="band quotes-x" aria-labelledby="quotes-h">
      <div className="wrap">
        <h2 id="quotes-h" className="reveal">From people who tried it.</h2>
        <ul className="quotes">
          {QUOTES.map((q, i) => (
            <li key={i} className="reveal" style={{ ['--tilt' as string]: `${(i % 3) - 1}deg` }}>
              <blockquote>{q.text}</blockquote>
              <span className="mono">{q.who}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
