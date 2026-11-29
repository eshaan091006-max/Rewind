import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const submitResponse = vi.fn()
const joinWaitlist = vi.fn()
vi.mock('../lib/data', () => ({ submitResponse: (...a: unknown[]) => submitResponse(...a), joinWaitlist: (...a: unknown[]) => joinWaitlist(...a) }))

import { Survey } from './Survey'

const renderSurvey = () =>
  render(
    <MemoryRouter>
      <Survey />
    </MemoryRouter>,
  )

const next = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole('button', { name: 'Next' }))
const group = (name: RegExp) => screen.getByRole('group', { name })

async function fillToPrice(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByLabelText('Student'))
  await user.click(screen.getByLabelText('Windows'))
  await user.clear(screen.getByLabelText(/hours a day/i))
  await user.type(screen.getByLabelText(/hours a day/i), '6')
  await next(user)
  await user.click(screen.getByLabelText('About once a week'))
  await user.click(screen.getByLabelText('Screenshots'))
  await user.click(within(group(/how much does it cost you/i)).getByLabelText('3'))
  await next(user)
  await user.click(screen.getByLabelText('Only if I can pause it and choose what it skips'))
  await user.click(screen.getByLabelText('Nothing leaves my laptop'))
  await next(user)
}

async function fillPrices(user: ReturnType<typeof userEvent.setup>, values: string[]) {
  const labels = [/so cheap/i, /a bargain/i, /getting expensive/i, /too expensive/i]
  for (const [i, label] of labels.entries()) {
    await user.clear(screen.getByLabelText(label))
    await user.type(screen.getByLabelText(label), values[i])
  }
}

async function fillToEnd(user: ReturnType<typeof userEvent.setup>) {
  await fillToPrice(user)
  await fillPrices(user, ['99', '299', '699', '1499'])
  await next(user)
  await user.click(screen.getByLabelText('Pay yearly'))
  await user.click(within(group(/if it were free/i)).getByLabelText('4'))
  await user.click(within(group(/your bargain price/i)).getByLabelText('3'))
  await user.click(screen.getByLabelText('Works offline'))
}

beforeEach(() => {
  submitResponse.mockReset()
  joinWaitlist.mockReset()
  localStorage.clear()
})

describe('Survey', () => {
  it('stays on step 1 and explains what is missing', async () => {
    const user = userEvent.setup()
    renderSurvey()
    await next(user)
    expect(screen.getAllByText('Pick the option closest to you.').length).toBeGreaterThan(0)
    expect(screen.getByText('Step 1 of 5')).toBeInTheDocument()
  })

  it('blocks the price step when amounts are out of order', async () => {
    const user = userEvent.setup()
    renderSurvey()
    await fillToPrice(user)
    await fillPrices(user, ['299', '99', '699', '1499'])
    await next(user)
    expect(screen.getByText(/too cheap ≤ bargain ≤ expensive ≤ too expensive/)).toBeInTheDocument()
    expect(screen.getByText('Step 4 of 5')).toBeInTheDocument()
  })

  it('rejects amounts that are not rupees', async () => {
    const user = userEvent.setup()
    renderSurvey()
    await fillToPrice(user)
    await fillPrices(user, ['abc', '299', '699', '1499'])
    await next(user)
    expect(screen.getByText('Enter all four amounts in rupees.')).toBeInTheDocument()
  })

  it('sends the answers once even after two quick clicks', async () => {
    const user = userEvent.setup()
    let resolve: (v: unknown) => void = () => {}
    submitResponse.mockReturnValue(new Promise(r => (resolve = r)))
    renderSurvey()
    await fillToEnd(user)
    const send = screen.getByRole('button', { name: 'Send answers' })
    await user.click(send)
    await user.click(send)
    resolve({ ok: true })
    expect(await screen.findByText(/thank you/i)).toBeInTheDocument()
    expect(submitResponse).toHaveBeenCalledTimes(1)
    expect(submitResponse.mock.calls[0][0]).toMatchObject({
      role: 'student', hours: 6, price: { tooCheap: 99, bargain: 299, expensive: 699, tooExpensive: 1499 },
    })
  })

  it('keeps the answers and lets you retry when sending fails', async () => {
    const user = userEvent.setup()
    submitResponse.mockResolvedValue({ ok: false, error: 'offline' })
    renderSurvey()
    await fillToEnd(user)
    await user.click(screen.getByRole('button', { name: 'Send answers' }))
    expect(await screen.findByText("Couldn't send your answers. Check your connection and try again.")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send answers' })).toBeEnabled()
    expect(screen.getByLabelText('Works offline')).toBeChecked()
  })

  it('validates and submits the waitlist', async () => {
    const user = userEvent.setup()
    renderSurvey()
    const box = screen.getByRole('region', { name: /waitlist/i })
    await user.type(within(box).getByLabelText('Your email'), 'priya@example.com')
    await user.click(within(box).getByRole('button', { name: 'Join the waitlist' }))
    expect(within(box).getByText('Tick the box so we can email you.')).toBeInTheDocument()
    expect(joinWaitlist).not.toHaveBeenCalled()

    joinWaitlist.mockResolvedValue({ ok: false, error: 'duplicate' })
    await user.click(within(box).getByRole('checkbox'))
    await user.click(within(box).getByRole('button', { name: 'Join the waitlist' }))
    expect(await within(box).findByText("You're already on the list.")).toBeInTheDocument()
    expect(joinWaitlist).toHaveBeenCalledWith('priya@example.com', true)
  })

  it('rejects an invalid waitlist email', async () => {
    const user = userEvent.setup()
    renderSurvey()
    const box = screen.getByRole('region', { name: /waitlist/i })
    await user.type(within(box).getByLabelText('Your email'), 'not-an-email')
    await user.click(within(box).getByRole('checkbox'))
    await user.click(within(box).getByRole('button', { name: 'Join the waitlist' }))
    expect(within(box).getByText('Enter a valid email address.')).toBeInTheDocument()
  })

  it('remembers a draft across a reload', async () => {
    const user = userEvent.setup()
    const first = renderSurvey()
    await user.click(screen.getByLabelText('Student'))
    first.unmount()
    renderSurvey()
    expect(screen.getByLabelText('Student')).toBeChecked()
  })

  it('still works when browser storage throws', async () => {
    const user = userEvent.setup()
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    renderSurvey()
    await user.click(screen.getByLabelText('Student'))
    expect(screen.getByLabelText('Student')).toBeChecked()
    spy.mockRestore()
  })
})

describe('Survey accessibility', () => {
  it('moves focus to the first unanswered question and ties the error to it', async () => {
    const user = userEvent.setup()
    renderSurvey()
    await next(user)
    const first = screen.getByLabelText('Student')
    expect(first).toHaveFocus()
    expect(first).toHaveAttribute('aria-invalid', 'true')
    expect(group(/which describes you best/i)).toHaveAccessibleDescription('Pick the option closest to you.')
  })

  it('ties a price error to the price inputs', async () => {
    const user = userEvent.setup()
    renderSurvey()
    await fillToPrice(user)
    await fillPrices(user, ['500', '100', '700', '900'])
    await next(user)
    expect(screen.getByLabelText(/so cheap/i)).toHaveFocus()
    expect(screen.getByLabelText(/a bargain/i)).toHaveAccessibleDescription(/at least the one before it/)
  })

  it('moves focus to the new step after Next', async () => {
    const user = userEvent.setup()
    renderSurvey()
    await user.click(screen.getByLabelText('Student'))
    await user.click(screen.getByLabelText('Windows'))
    await user.type(screen.getByLabelText(/hours a day/i), '6')
    await next(user)
    expect(screen.getByText('Step 2 of 5')).toHaveFocus()
  })
})
