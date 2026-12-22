import { useState } from 'react'
import { Query, type Movie } from './api'
import { Table } from './Table'

type Year = { year: number; winnerCount: number }
type Studio = { name: string; winCount: number }
type Interval = { producer: string; interval: number; previousWin: number; followingWin: number }

function Intervals({ title, items }: { title: string; items: Interval[] }) {
  return <>
    <h3>{title}</h3>
    <Table label={title} columns={['Producer', 'Interval', 'Previous year', 'Following year']}
      rows={items.map(i => [i.producer, i.interval, i.previousWin, i.followingWin])} />
  </>
}

function Winners({ movies, year }: { movies: Movie[]; year: string }) {
  return <Table label="Winners by year" columns={['ID', 'Year', 'Title']}
    rows={movies.map(m => [m.id, m.year, m.title])}
    empty={year ? 'No winners in ' + year : 'Enter a year to see winners.'} />
}

function YearSearch() {
  const [year, setYear] = useState('')
  return <section>
    <h2>Movie winners by year</h2>
    <form onSubmit={event => {
      event.preventDefault()
      setYear(String(new FormData(event.currentTarget).get('year')))
    }}>
      <input required name="year" inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
        title="Enter a four-digit year" aria-label="Search by year" placeholder="Search by year" />
      <button>Search</button>
    </form>
    {year ? <Query<Movie[]> path={'/winnersByYear?year=' + year}>
      {movies => <Winners movies={movies} year={year} />}
    </Query> : <Winners movies={[]} year="" />}
  </section>
}

export function Dashboard() {
  return <div className="grid">
    <section>
      <h2>Years with multiple winners</h2>
      <Query<{ years: Year[] }> path="/yearsWithMultipleWinners">
        {({ years }) => <Table label="Multiple winners" columns={['Year', 'Win count']}
          rows={years.map(y => [y.year, y.winnerCount])} />}
      </Query>
    </section>
    <section>
      <h2>Top 3 studios by wins</h2>
      <Query<{ studios: Studio[] }> path="/studiosWithWinCount">
        {({ studios }) => <Table label="Top studios" columns={['Studio', 'Win count']}
          rows={[...studios].sort((a, b) => b.winCount - a.winCount).slice(0, 3)
            .map(s => [s.name, s.winCount])} />}
      </Query>
    </section>
    <section>
      <h2>Producer win intervals</h2>
      <Query<{ max: Interval[]; min: Interval[] }> path="/maxMinWinIntervalForProducers">
        {({ max, min }) => <>
          <Intervals title="Maximum" items={max} />
          <Intervals title="Minimum" items={min} />
        </>}
      </Query>
    </section>
    <YearSearch />
  </div>
}
