import type { Line } from './guard'

/** Reads text in the visitor's browser with Tesseract (WebAssembly). Everything it needs is served
 * from this site (public/ocr): no CDN, nothing about the image leaves the page. Loaded only when
 * someone uses the Try it page. */

type Progress = (stage: string, p: number) => void
type TWorker = Awaited<ReturnType<typeof import('tesseract.js')['createWorker']>>
let workerPromise: Promise<TWorker> | null = null
let report: Progress = () => {}

const STAGES: Record<string, string> = {
  'loading tesseract core': 'Loading the reader',
  'initializing tesseract': 'Starting the reader',
  'loading language traineddata': 'Loading English',
  'initializing api': 'Starting the reader',
  'recognizing text': 'Reading the screenshot',
}

function getWorker(): Promise<TWorker> {
  workerPromise ??= import('tesseract.js').then(({ createWorker }) =>
    createWorker('eng', 1, {
      workerPath: '/ocr/worker.min.js',
      corePath: '/ocr/',
      langPath: '/ocr/lang',
      workerBlobURL: false,
      logger: m => report(STAGES[m.status] ?? m.status, m.progress ?? 0),
    }),
  ).catch(e => { workerPromise = null; throw e })
  return workerPromise
}

interface TWord { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } }
interface TBlock { paragraphs: { lines: { words: TWord[] }[] }[] }

export async function readImage(image: HTMLCanvasElement, onProgress: Progress): Promise<Line[]> {
  report = onProgress
  const worker = await getWorker()
  const { data } = await worker.recognize(image, {}, { blocks: true })
  const blocks = (data as unknown as { blocks: TBlock[] | null }).blocks ?? []
  return blocks.flatMap(b => b.paragraphs.flatMap(p => p.lines.map(l => ({
    words: l.words.filter(w => w.text.trim()).map(w => ({ text: w.text, bbox: w.bbox })),
  })))).filter(l => l.words.length > 0)
}
