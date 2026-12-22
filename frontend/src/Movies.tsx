import { useState } from 'react'
import { Query, type Page } from './api'
import { Table } from './Table'

type PaginationProps = { page: number; total: number; change: (page: number) => void }

function Pagination({ page, total, change }: PaginationProps) {
  const start = Math.max(0, Math.min(page - 2, total - 5))
  const pages = Array.from({ length: Math.min(total, 5) }, (_, i) => start + i)
  return <nav aria-label="Pagination">
    <button aria-label="First page" disabled={!page} onClick={() => change(0)}>«</button>
    <button aria-label="Previous page" disabled={!page} onClick={() => change(page - 1)}>‹</button>
    {pages.map(n => <button key={n} aria-current={page === n ? 'page' : undefined}
      onClick={() => change(n)}>{n + 1}</button>)}
    <button aria-label="Next page" disabled={page >= total - 1} onClick={() => change(page + 1)}>›</button>
    <button aria-label="Last page" disabled={page >= total - 1} onClick={() => change(total - 1)}>»</button>
  </nav>
}

export function Movies() {
  const [year, setYear] = useState('')
  const [winner, setWinner] = useState('')
  const [page, setPage] = useState(0)
  const params = new URLSearchParams({ page: String(page), size: '15' })
  if (year) params.set('year', year)
  if (winner) params.set('winner', winner)

  return <section>
    <div className="filters">
      <label>Year
        <input inputMode="numeric" placeholder="All years" value={year} onChange={event => {
          setYear(event.target.value.replace(/\D/g, '').slice(0, 4))
          setPage(0)
        }} />
      </label>
      <label>Winner
        <select value={winner} onChange={event => {
          setWinner(event.target.value)
          setPage(0)
        }}>
          <option value="">All movies</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </label>
      <button disabled={!winner && !year} onClick={() => {
        setYear('')
        setWinner('')
        setPage(0)
      }}>Clear filters</button>
    </div>
    {year && year.length !== 4 ? <p role="status">Enter a four-digit year.</p> :
      <Query<Page> path={'?' + params}>
        {({ content, totalPages, totalElements }) => <>
          <Table label="Movies" columns={['ID', 'Year', 'Title', 'Winner']}
            rows={content.map(m => [m.id, m.year, m.title, m.winner ? <strong>Yes</strong> : 'No'])}
            empty="No movies match your filters." />
          <footer>
            <span>{totalElements} {totalElements === 1 ? 'movie' : 'movies'}</span>
            {totalPages > 1 && <Pagination page={page} total={totalPages} change={setPage} />}
          </footer>
        </>}
      </Query>}
  </section>
}
