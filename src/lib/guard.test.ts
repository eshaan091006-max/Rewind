import { describe, expect, it } from 'vitest'
import { findSecrets, luhnOk, type Line } from './guard'

/** Lines of words with made-up boxes, like the app's tests/helpers.make_lines. */
const lines = (...texts: string[]): Line[] =>
  texts.map((t, li) => ({
    words: t.split(' ').filter(Boolean).map((text, wi) => ({ text, bbox: { x0: wi * 80, y0: li * 30, x1: wi * 80 + 70, y1: li * 30 + 20 } })),
  }))

/** The line with every finding replaced by [kind], as the app stores it. */
function redacted(...texts: string[]): string {
  const ls = lines(...texts)
  const hidden = new Map<string, string>()
  for (const f of findSecrets(ls)) f.words.forEach(w => hidden.set(`${f.line}:${w}`, f.kind))
  return ls.map((l, li) => {
    const parts: string[] = []
    let prev: string | undefined
    l.words.forEach((w, wi) => {
      const k = hidden.get(`${li}:${wi}`)
      if (!k) parts.push(w.text)
      else if (k !== prev) parts.push(`[${k}]`)
      prev = k
    })
    return parts.join(' ')
  }).join('\n')
}

describe('the privacy rules (ported from the app)', () => {
  it('checks card numbers with the Luhn checksum', () => {
    expect(luhnOk('4539148803436467')).toBe(true)
    expect(luhnOk('4539148803436468')).toBe(false)
  })

  it.each([
    ['Card number 4539 1488 0343 6467', '6467'],
    ['my card is 5229 7ß24 1459 9543 can you book the tickets', '1459'],    // 0 read as ß
    ['test card 4111 1111 1111 1111 for the sandbox', '4111'],
    ['Your OTP is 482913. Do not share it with anyone.', '482913'],
    ['74ß844 is your verification code for Swiggy.', '74ß844'],
    ['Password: Monsoon#1714', 'Monsoon'],
    ['OPENAI_API_KEY=sk-proj-9xQ2mLp7Rt4vZk8WnB3c', 'sk-proj'],
    ['Authorization: Bearer ghp UrvMkoZ026brt51Wc9Vf50KEgRUzofdq5VIT', 'UrvM'],
    ['https://api.example.com/v1?key=9xQ2mLp7Rt4vZk8WnB3c', '9xQ2'],
  ])('hides %s', (text, secret) => {
    expect(redacted(text)).not.toContain(secret)
  })

  it('hides a code on the line after "Your verification code:"', () => {
    expect(redacted('Your verification code:', '482913')).not.toContain('482913')
  })

  it.each([
    'Tracking ID 4512 7788 9901 2345', 'Order #408-2219931-7745012', 'Call +91 98200 12345',
    'Version 3.12.1 (build 20261104)', 'Forgot password?', 'Your card will arrive by 05/12',
    '00000000 0000 0000 0000 0000',
  ])('leaves look-alikes alone: %s', text => {
    expect(redacted(text)).toBe(text)
  })
  it('calls an API key an API key, even after KEY=', () => {
    const [f] = findSecrets(lines('OPENAI_API_KEY=sk-proj-9xQ2mLp7Rt4vZk8WnB3c'))
    expect(f.kind).toBe('token')
  })
})
