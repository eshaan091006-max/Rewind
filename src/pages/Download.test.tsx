import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const URL_ = 'https://github.com/x/rewind/releases/download/v0.1.0/Rewind-Setup-0.1.0.exe'
const config = vi.hoisted(() => ({ downloadUrl: null as string | null, supabaseUrl: null, supabaseAnonKey: null, proPrice: null }))
vi.mock('../config', () => ({ config }))

import { Download } from './Download'

const renderDownload = () => render(<MemoryRouter><Download /></MemoryRouter>)

beforeEach(() => {
  config.downloadUrl = URL_
})

describe('Download', () => {
  it('links the download button to the configured installer', () => {
    renderDownload()
    expect(screen.getByRole('link', { name: /download for windows/i })).toHaveAttribute('href', URL_)
  })

  it('shows a disabled "coming soon" button when no installer is configured', () => {
    config.downloadUrl = null
    renderDownload()
    expect(screen.queryByRole('link', { name: /download for windows/i })).toBeNull()
    expect(screen.getByRole('button', { name: 'Download coming soon' })).toBeDisabled()
  })

  it('walks through the SmartScreen warning', () => {
    renderDownload()
    expect(screen.getByText(/More info/)).toBeInTheDocument()
    expect(screen.getByText(/Run anyway/)).toBeInTheDocument()
  })

  it('states the system requirements', () => {
    renderDownload()
    expect(screen.getByText(/Windows 10 or 11, 64-bit, 8 GB RAM/)).toBeInTheDocument()
  })
})
