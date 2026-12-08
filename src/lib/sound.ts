import { useEffect, useState } from 'react'

/** Tape-deck sounds, synthesised with Web Audio (no audio files). Off until the visitor turns
 * them on with the speaker button; the choice is remembered. Every call is a no-op while off. */

export type Sfx = 'clunk' | 'whirr' | 'click' | 'beep' | 'slam'
const KEY = 'rewind-sound'
const EVENT = 'rewind-sound'
let ctx: AudioContext | null = null

export function soundOn(): boolean {
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}

export function setSound(on: boolean) {
  try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: on }))
  if (on) play('click')
}

export function useSound(): boolean {
  const [on, setOn] = useState(() => (typeof window === 'undefined' ? false : soundOn()))
  useEffect(() => {
    const f = (e: Event) => setOn((e as CustomEvent<boolean>).detail)
    window.addEventListener(EVENT, f)
    return () => window.removeEventListener(EVENT, f)
  }, [])
  return on
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noise(a: AudioContext, seconds: number): AudioBufferSourceNode {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * seconds), a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const src = a.createBufferSource()
  src.buffer = buf
  return src
}

function env(a: AudioContext, peak: number, attack: number, release: number, at = a.currentTime): GainNode {
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(peak, at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + release)
  g.connect(a.destination)
  return g
}

/** Play a sound if sound is on. `seconds` sets how long the whirr runs. */
export function play(sfx: Sfx, seconds = 1.1) {
  if (!soundOn()) return
  const a = audio()
  if (!a) return
  const t = a.currentTime
  if (sfx === 'clunk' || sfx === 'slam') {
    // A cassette door: a low thump plus a short click of noise.
    const o = a.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(sfx === 'slam' ? 140 : 110, t)
    o.frequency.exponentialRampToValueAtTime(40, t + 0.18)
    o.connect(env(a, sfx === 'slam' ? 0.5 : 0.35, 0.005, 0.22))
    o.start(t)
    o.stop(t + 0.3)
    const n = noise(a, 0.06)
    const f = a.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 1800
    n.connect(f).connect(env(a, 0.18, 0.002, 0.05))
    n.start(t)
  } else if (sfx === 'whirr') {
    // Tape winding: band-passed noise sweeping up, with a motor hum underneath.
    const n = noise(a, seconds)
    const f = a.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 6
    f.frequency.setValueAtTime(500, t)
    f.frequency.exponentialRampToValueAtTime(2600, t + seconds)
    n.connect(f).connect(env(a, 0.16, 0.08, seconds - 0.08))
    n.start(t)
    const o = a.createOscillator()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(70, t)
    o.frequency.exponentialRampToValueAtTime(190, t + seconds)
    const lp = a.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 400
    o.connect(lp).connect(env(a, 0.05, 0.08, seconds - 0.08))
    o.start(t)
    o.stop(t + seconds)
  } else if (sfx === 'click') {
    const n = noise(a, 0.03)
    const f = a.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 3200
    n.connect(f).connect(env(a, 0.25, 0.001, 0.025))
    n.start(t)
  } else if (sfx === 'beep') {
    const o = a.createOscillator()
    o.type = 'square'
    o.frequency.value = 1320
    o.connect(env(a, 0.06, 0.005, 0.12))
    o.start(t)
    o.stop(t + 0.16)
  }
}
