import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('rewrites every path to index.html so deep links work', () => {
  const v = JSON.parse(readFileSync('vercel.json', 'utf8'))
  expect(v.rewrites).toContainEqual({ source: '/(.*)', destination: '/index.html' })
})

it('sends security headers: no framing, no sniffing, and only our own scripts and fonts', () => {
  const v = JSON.parse(readFileSync('vercel.json', 'utf8'))
  const headers = Object.fromEntries(v.headers[0].headers.map((h: { key: string; value: string }) => [h.key, h.value]))
  expect(v.headers[0].source).toBe('/(.*)')
  expect(headers['X-Frame-Options']).toBe('DENY')
  expect(headers['X-Content-Type-Options']).toBe('nosniff')
  expect(headers['Content-Security-Policy']).toContain("script-src 'self'")
  expect(headers['Content-Security-Policy']).toContain("font-src 'self'")
  expect(headers['Content-Security-Policy']).not.toContain('googleapis')
})

it('lets the Try it page run its WebAssembly reader, but never allows eval or a CDN', () => {
  const v = JSON.parse(readFileSync('vercel.json', 'utf8'))
  const csp: string = v.headers[0].headers.find((h: { key: string }) => h.key === 'Content-Security-Policy').value
  expect(csp).toContain("script-src 'self' 'wasm-unsafe-eval';")
  expect(csp).not.toContain("'unsafe-eval'")
  const hosts = (csp.match(/(https?|wss):\/\/[^\s;]+/g) ?? []).filter(h => !h.endsWith('.supabase.co'))
  expect(hosts).toEqual([])   // the reader is self-hosted: the only outside host is the survey's database
})
