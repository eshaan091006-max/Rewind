import { copyFileSync, mkdirSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** The Try it page reads screenshots in the browser with Tesseract. Its worker and WebAssembly
 * engine are copied from node_modules into public/ocr on every dev start and build, so the site
 * serves them itself (no CDN). The English model is committed at public/ocr/lang. */
function selfHostOcr(): Plugin {
  const files: [string, string][] = [
    ['tesseract.js/dist/worker.min.js', 'worker.min.js'],
    ...['lstm', 'simd-lstm', 'relaxedsimd-lstm'].map(v =>
      [`tesseract.js-core/tesseract-core-${v}.wasm.js`, `tesseract-core-${v}.wasm.js`] as [string, string]),
  ]
  return {
    name: 'self-host-ocr',
    buildStart() {
      mkdirSync('public/ocr', { recursive: true })
      for (const [from, to] of files) copyFileSync(`node_modules/${from}`, `public/ocr/${to}`)
    },
  }
}

export default defineConfig({
  plugins: [react(), selfHostOcr()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
