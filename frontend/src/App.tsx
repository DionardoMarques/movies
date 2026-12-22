import { useEffect, useState } from 'react'
import { Dashboard } from './Dashboard'
import { Movies } from './Movies'

export function App() {
  const [hash, setHash] = useState(location.hash)
  const list = hash === '#movies'

  useEffect(() => {
    const update = () => setHash(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  return <>
    <header>
      <svg viewBox="0 0 24 24" width="30" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="3" width="20" height="18" rx="2" />
        <path d="M6 3v18M18 3v18M2 9h4m12 0h4M2 15h4m12 0h4M10 9l4 3-4 3z" />
      </svg>
      Movies <span>Golden Raspberry Awards</span>
    </header>
    <div className="layout">
      <nav aria-label="Main">
        <a href="#dashboard" aria-current={!list ? 'page' : undefined}>Dashboard</a>
        <a href="#movies" aria-current={list ? 'page' : undefined}>Movie list</a>
      </nav>
      <main>
        <h1>{list ? 'Movie list' : 'Dashboard'}</h1>
        {list ? <Movies /> : <Dashboard />}
      </main>
    </div>
  </>
}
