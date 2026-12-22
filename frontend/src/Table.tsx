import type { ReactNode } from 'react'

type Props = {
  label: string
  columns: ReactNode[]
  rows: ReactNode[][]
  empty?: string
}

export function Table({ label, columns, rows, empty = 'No results' }: Props) {
  return <div className="scroll">
    <table aria-label={label}>
      <thead><tr>{columns.map((column, i) => <th scope="col" key={i}>{column}</th>)}</tr></thead>
      <tbody>
        {rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}
        {!rows.length && <tr><td className="empty" colSpan={columns.length}>{empty}</td></tr>}
      </tbody>
    </table>
  </div>
}
