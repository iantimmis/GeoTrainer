import type { CSSProperties } from 'react'
import type { Place } from '../game/types'
import './TableBoard.css'

interface Props {
  places: Place[]
  columns: number
  cell: (id: string) => { row: number; col: number; label: string; number: string }
  found: ReadonlySet<string>
  latest?: string
  missed: ReadonlySet<string>
  wrong?: string
  highlight?: string
  /** Show each cell's short label (an element's symbol) before it is named; hard mode hides it. */
  labels: boolean
  /** When set, open cells can be clicked. */
  onPick?: (id: string) => void
}

/** A grid where each place has a fixed cell, numbered, filling in with its name as it is found. */
export function TableBoard({ places, columns, cell, found, latest, missed, wrong, highlight, labels, onPick }: Props) {
  const cells = places.map((p) => ({ place: p, ...cell(p.id) }))
  const rows = Math.max(...cells.map((c) => c.row))
  return (
    <div className="table-scroll">
      <ol
        className={`table-board${labels ? '' : ' no-labels'}`}
        style={{ '--columns': columns, '--rows': rows } as CSSProperties}
        aria-label={`${found.size} of ${places.length} named`}
      >
        {cells.map(({ place: p, row, col, label, number }) => {
          const state = found.has(p.id) ? 'is-found' : missed.has(p.id) ? 'is-missed' : 'is-open'
          const classes = [
            'table-cell',
            state,
            p.id === latest && 'is-latest',
            p.id === wrong && 'is-wrong',
            p.id === highlight && 'is-highlight',
          ]
          return (
            <li key={p.id} className={classes.filter(Boolean).join(' ')} style={{ gridRow: row, gridColumn: col }}>
              <button
                type="button"
                className="table-button"
                data-place={p.id}
                disabled={!onPick || state !== 'is-open'}
                onClick={() => onPick?.(p.id)}
                aria-label={state === 'is-open' ? `Number ${number}` : p.name}
                title={state === 'is-open' ? undefined : p.name}
              >
                <span className="table-number tabular">{number}</span>
                <span className="table-label">{label}</span>
                <span className="table-name">{state === 'is-open' ? '' : p.name}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
