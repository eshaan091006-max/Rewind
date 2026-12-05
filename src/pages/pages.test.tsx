import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const config = vi.hoisted(() => ({ downloadUrl: 'https://github.com/x/rewind/releases/download/v0.1.0/Rewind-Setup-0.1.0.exe', supabaseUrl: null, supabaseAnonKey: null, proPrice: null as string | null, surveyUrl: 'https://survey.example' as string | null }))
vi.mock('../config', () => ({ config }))

import { AppRoutes } from '../App'
import { Compare } from './Compare'
import { Features } from './Features'
import { Home } from './Home'
import { HowItWorks } from './HowItWorks'
import { Pricing } from './Pricing'
import { Security } from './Security'

const show = (page: ReactElement) => render(<MemoryRouter>{page}</MemoryRouter>)

const INSTALLER = config.downloadUrl

beforeEach(() => {
  config.downloadUrl = INSTALLER
  config.proPrice = null
  config.surveyUrl = 'https://survey.example'
})

describe('Home', () => {
  it('leads with the promise and links to every chapter', () => {
    show(<Home />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Find anything you've seen on your screen.")
    for (const [name, href] of [[/how it works/i, '/how-it-works'], [/security/i, '/security'], [/compare/i, '/compare'], [/pricing/i, '/pricing']] as const) {
      expect(screen.getAllByRole('link', { name }).some(a => a.getAttribute('href') === href)).toBe(true)
    }
  })

  it('links its privacy promise to how it was tested', () => {
    show(<Home />)
    expect(screen.getAllByRole('link', { name: /how we tested/i }).some(a => a.getAttribute('href') === '/security#how-we-tested')).toBe(true)
  })
})

describe('Home call to action', () => {
  it('leads with the download when an installer is set', () => {
    show(<Home />)
    const hero = document.querySelector('.hero') as HTMLElement
    expect(within(hero).getByRole('link', { name: /download for windows/i })).toBeInTheDocument()
  })

  it('leads with How it works, not a dead button, when there is no installer yet', () => {
    config.downloadUrl = null as unknown as string
    show(<Home />)
    const hero = document.querySelector('.hero') as HTMLElement
    expect(within(hero).queryByRole('button', { name: /coming soon/i })).toBeNull()
    expect(within(hero).getByRole('link', { name: 'How it works' })).toHaveClass('primary')
    expect(within(hero).getByText(/installer coming soon/i)).toBeInTheDocument()
  })
})

describe('Security', () => {
  it('states every measured result inside the "How we tested" section', () => {
    show(<Security />)
    const tested = document.getElementById('how-we-tested')!
    for (const n of ['96.3%', '100%', '0.8%', '93%', '55%', '21 KB']) expect(tested.textContent).toContain(n)
    expect(tested.textContent).toMatch(/generated|made-up/i)
  })
})

describe('How it works', () => {
  it('walks through the four steps', () => {
    show(<HowItWorks />)
    for (const s of ['Capture', 'Read', 'Hide secrets', 'Search']) expect(screen.getByRole('heading', { name: s })).toBeInTheDocument()
  })

  it('makes no idle-cost claim the evaluation did not measure', () => {
    show(<HowItWorks />)
    expect(screen.queryByText(/nothing at all while|draws nothing/i)).toBeNull()
  })
})

describe('Compare', () => {
  it('compares Rewind with Recall, browser history and screenshots', () => {
    show(<Compare />)
    const table = screen.getByRole('table')
    for (const h of ['Microsoft Recall', 'Browser history', 'Screenshots', 'Rewind']) expect(within(table).getByRole('columnheader', { name: h })).toBeInTheDocument()
  })
})

describe('Pricing', () => {
  it('sends Pro to the waitlist, never to a checkout', () => {
    show(<Pricing />)
    const pricing = screen.getByRole('region', { name: /pricing/i })
    expect(within(pricing).getByRole('link', { name: 'Join the waitlist' })).toHaveAttribute('href', 'https://survey.example/#waitlist')
    expect(screen.queryByRole('button', { name: /buy|checkout|pay now/i })).toBeNull()
    expect(screen.queryByRole('link', { name: /buy|checkout|pay now/i })).toBeNull()
    expect(screen.queryByLabelText(/card/i)).toBeNull()
  })

  it('shows the survey-set price only when one is configured', () => {
    show(<Pricing />)
    expect(screen.getByText('Price set by our survey')).toBeInTheDocument()
  })

  it('shows the configured Pro price per year', () => {
    config.proPrice = '449'
    show(<Pricing />)
    expect(screen.getByText(/₹449/)).toBeInTheDocument()
  })

  it('says which Pro features are built and which are still planned', () => {
    show(<Pricing />)
    const pro = document.querySelector('.plan.pro') as HTMLElement
    expect(within(pro).getByText(/meeting memory/i).closest('li')?.textContent).not.toMatch(/planned/i)
    expect(within(pro).getByText(/ai studio/i).closest('li')?.textContent).toMatch(/planned/i)
    const free = document.querySelector('.plan:not(.pro)') as HTMLElement
    expect(within(free).queryByText(/meeting memory/i)).toBeNull()
  })

  it('lists the features that shipped in 0.3 as free, not planned', () => {
    show(<Pricing />)
    const free = document.querySelector('.plan:not(.pro)') as HTMLElement
    for (const f of [/tesseract bundled/i, /every monitor/i, /encrypted backup/i]) {
      const li = within(free).getByText(f).closest('li')
      expect(li?.textContent).not.toMatch(/planned/i)
    }
  })

  it('says the waitlist is coming when no survey site is set', () => {
    config.surveyUrl = null
    show(<Pricing />)
    expect(screen.getByRole('button', { name: 'Waitlist opening soon' })).toBeDisabled()
  })

  it('answers the common questions', () => {
    show(<Pricing />)
    expect(screen.getByText('Does Rewind upload anything?')).toBeInTheDocument()
  })
})

describe('Navigation', () => {
  const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)

  it('links every page from the main menu', () => {
    at('/')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    for (const name of ['How it works', 'Security', 'Compare', 'Pricing', 'Download']) {
      expect(within(nav).getByRole('link', { name })).toBeInTheDocument()
    }
    expect(within(nav).getByRole('link', { name: /survey/i })).toHaveAttribute('href', 'https://survey.example')
  })

  it('opens and closes the menu on small screens, closing it after a page is picked', async () => {
    const user = userEvent.setup()
    at('/')
    const toggle = screen.getByRole('button', { name: 'Menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Pricing' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/pricing/i)
  })
})

describe('Features', () => {
  it('is in the navigation and groups what Rewind does', () => {
    render(<MemoryRouter initialEntries={['/features']}><AppRoutes /></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/everything rewind does/i)
    for (const group of [/find it/i, /understand your time/i, /keep it private/i, /keep and share/i, /make it yours/i]) {
      expect(screen.getByRole('heading', { level: 2, name: group })).toBeInTheDocument()
    }
    expect(screen.getAllByRole('link', { name: /^features$/i }).some(a => a.getAttribute('href') === '/features')).toBe(true)
  })

  it('is honest about what is experimental', () => {
    show(<Features />)
    expect(screen.getByText(/ai answers/i).closest('li')?.textContent).toMatch(/experimental/i)
  })
})
