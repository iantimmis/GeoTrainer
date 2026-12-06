import { useEffect, useState } from 'react'

/** Five columns on a wide screen, three on a tablet and one on a phone, matching Hub.css. */
const BREAKPOINTS: [query: string, columns: number][] = [
  ['(max-width: 40rem)', 1],
  ['(max-width: 64rem)', 3],
]

const current = () => BREAKPOINTS.find(([query]) => window.matchMedia(query).matches)?.[1] ?? 5

/** How many genre columns fit the window, updated as it resizes. */
export function useColumnCount(): number {
  const [columns, setColumns] = useState(current)
  useEffect(() => {
    const lists = BREAKPOINTS.map(([query]) => window.matchMedia(query))
    const update = () => setColumns(current())
    lists.forEach((l) => l.addEventListener('change', update))
    return () => lists.forEach((l) => l.removeEventListener('change', update))
  }, [])
  return columns
}
