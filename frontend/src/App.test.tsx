import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { App } from './App'
import { Movies } from './Movies'
import { Dashboard } from './Dashboard'

const get = vi.fn()
const movie = { id: 1, title: 'First', year: 1990, winner: true }
const page = { content: [movie], totalPages: 8, totalElements: 118 }
const json = (data: unknown) => Response.json(data)
const change = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

beforeEach(() => {
  vi.stubGlobal('fetch', get)
  get.mockImplementation(async (url: string) => {
    if (url.includes('yearsWith')) return json({ years: [{ year: 1986, winnerCount: 2 }] })
    if (url.includes('studiosWith')) return json({
      studios: ['Fourth', 'Third', 'Second', 'Top'].map((name, winCount) => ({ name, winCount }))
    })
    if (url.includes('maxMin')) {
      const win = { producer: 'Ana', interval: 2, previousWin: 1992, followingWin: 1994 }
      return json({ max: [win, { ...win, producer: 'Bo' }], min: [win] })
    }
    if (url.includes('winnersByYear')) return json(url.endsWith('1990')
      ? [movie, { ...movie, id: 2, title: 'Other' }] : [])
    return json(page)
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  get.mockReset()
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
})

it('navigates between views with hash links', async () => {
  render(<App />)
  fireEvent.click(screen.getByText('Movie list'))
  await screen.findByText('First')
  fireEvent.click(screen.getByText('Dashboard'))
  await screen.findByText('1986')
})

it('shows multiple winner years, ranks studios and preserves tied producers', async () => {
  render(<Dashboard />)
  await screen.findByText('1986')
  const studios = within(screen.getByLabelText('Top studios'))
  expect(studios.getAllByRole('row').map(r => r.textContent).slice(1)).toEqual(['Top3', 'Second2', 'Third1'])
  expect(screen.getAllByText('Ana')).toHaveLength(2)
  expect(within(screen.getByLabelText('Maximum')).getByText('Bo')).toBeTruthy()
  expect(within(screen.getByLabelText('Minimum')).getByText('1994')).toBeTruthy()
})

it('validates year searches and displays all winners or an empty state', async () => {
  render(<Dashboard />)
  await screen.findByText('1986')
  change('Search by year', '99')
  click('Search')
  expect(get).toHaveBeenCalledTimes(3)
  change('Search by year', '1990')
  click('Search')
  await screen.findByText('Other')
  expect(screen.getByText('First')).toBeTruthy()
  change('Search by year', '1900')
  click('Search')
  await screen.findByText('No winners in 1900')
})

it('maps numbered, first, last and adjacent pages to zero-based requests', async () => {
  render(<Movies />)
  await screen.findByText('First')
  expect((screen.getByLabelText('Previous page') as HTMLButtonElement).disabled).toBe(true)
  for (const [name, index] of Object.entries({
    '3': 2, 'Next page': 3, 'Previous page': 2, 'Last page': 7, 'First page': 0
  })) {
    click(name)
    await screen.findByText('First')
    expect(get.mock.lastCall?.[0]).toMatch(new RegExp('page=' + index + '&size=15$'))
    if (index === 7) expect((screen.getByLabelText('Next page') as HTMLButtonElement).disabled).toBe(true)
  }
})

it('resets pagination, combines filters including false, and clears both', async () => {
  render(<Movies />)
  await screen.findByText('First')
  click('Next page')
  await screen.findByText('First')
  change('Year', '19')
  expect(screen.getByRole('status').textContent).toContain('four-digit')
  change('Year', '1990')
  await screen.findByText('First')
  expect(get.mock.lastCall?.[0]).toContain('page=0&size=15&year=1990')
  change('Winner', 'true')
  await screen.findByText('First')
  expect(get.mock.lastCall?.[0]).toContain('winner=true')
  get.mockResolvedValueOnce(json({ content: [], totalElements: 0, totalPages: 0 }))
  change('Winner', 'false')
  await screen.findByText('No movies match your filters.')
  expect(get.mock.lastCall?.[0]).toContain('year=1990&winner=false')
  click('Clear filters')
  await screen.findByText('First')
  expect(get.mock.lastCall?.[0]).toMatch(/page=0&size=15$/)
})

it('aborts stale requests and retries HTTP failures', async () => {
  get.mockReturnValueOnce(new Promise(() => {})).mockResolvedValueOnce(new Response(null, { status: 500 }))
  render(<Movies />)
  expect(screen.getByRole('status').textContent).toContain('Loading')
  change('Winner', 'true')
  expect(get.mock.calls[0][1].signal.aborted).toBe(true)
  await screen.findByRole('alert')
  click('Retry')
  await screen.findByText('First')
})

it('stops stalled requests and offers a retry', () => {
  vi.useFakeTimers()
  get.mockReturnValueOnce(new Promise(() => {}))
  render(<Movies />)
  act(() => { vi.advanceTimersByTime(15000) })
  expect(get.mock.calls[0][1].signal.aborted).toBe(true)
  expect(screen.getByRole('alert').textContent).toContain('Retry')
})

it('keeps the other dashboard panels usable when one request fails', async () => {
  get.mockRejectedValueOnce(new Error('Offline'))
  render(<Dashboard />)
  await screen.findByRole('alert')
  expect(screen.getByText('Top')).toBeTruthy()
  click('Retry')
  await screen.findByText('1986')
  expect(get).toHaveBeenCalledTimes(4)
})
