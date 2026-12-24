import { useEffect, useState, type ReactNode } from 'react'

const base = 'https://challenge.outsera.tech/api/movies'

export type Movie = { id: number; year: number; title: string; winner: boolean }
export type Page = { content: Movie[]; totalPages: number; totalElements: number }

type Result<T> = { path: string; data?: T; failed?: boolean }

type Props<T> = {
  path: string
  children: (data: T) => ReactNode
}

export function Query<T>({ path, children }: Props<T>) {
  const [result, setResult] = useState<Result<T>>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const timeout = window.setTimeout(() => {
      controller.abort()
      setResult({ path, failed: true })
    }, 15000)

    async function load() {
      try {
        const response = await fetch(base + path, { signal })
        if (!response.ok) throw new Error(response.statusText)
        const data: T = await response.json()
        if (data == null) throw new Error('Missing response body')
        if (!signal.aborted) setResult({ path, data })
      } catch {
        if (!signal.aborted) setResult({ path, failed: true })
      } finally {
        window.clearTimeout(timeout)
      }
    }

    load()
    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [path, attempt])

  if (result?.path === path && result.failed) {
    return <p role="alert">Could not load results. <button onClick={() => {
      setResult(undefined)
      setAttempt(attempt + 1)
    }}>Retry</button></p>
  }
  if (result?.path !== path || !result.data) return <p role="status">Loading…</p>
  return children(result.data)
}
