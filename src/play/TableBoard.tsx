import type { CSSProperties } from 'react'
import type { Place } from '../game/types'
import './TableBoard.css'

interface Props {
  places: Place[]
  columns: number
  aspect?: number
  spacerAfter?: number
  cell: (id: string) => { row: number; col: number; label: string; number: string }
  found: ReadonlySet<string>
  latest?: string
  missed: ReadonlySet<string>
  /** Places never reached when the run ended: drawn gray, apart from the wrong ones. */
  skipped?: ReadonlySet<string>
  wrong?: string
  highlight?: string
  /** Show each cell's short label (an element's symbol) before it is named; hard mode hides it. */
  labels: boolean
  /** When set, open cells can be clicked. */
  onPick?: (id: string) => void
}

/** A grid where each place has a fixed cell, numbered, filling in with its name as it is found. */
export function TableBoard({
  places,
  columns,
  aspect = 1,
  spacerAfter,
  cell,
  found,
  latest,
  missed,
  skipped,
  wrong,
  highlight,
  labels,
  onPick,
}: Props) {
  const cells = places.map((p) => ({ place: p, ...cell(p.id) }))
  const rows = Math.max(...cells.map((c) => c.row))
  const SPACER = 0.4
  const style = {
    '--columns': columns,
    '--rows': rows,
    '--aspect': aspect,
    // Rows of height the board must fit, counting the spacer as a short row.
    '--row-units': spacerAfter ? rows - 1 + SPACER : rows,
    gridTemplateRows: spacerAfter ? `repeat(${spacerAfter}, var(--cell)) calc(var(--cell) * ${SPACER})` : undefined,
  } as CSSProperties
  return (
    <div className="table-scroll">
      <ol
        className={`table-board${labels ? '' : ' no-labels'}${aspect > 1 ? ' is-wide' : ''}`}
        style={style}
        aria-label={`${found.size} of ${places.length} named`}
      >
        {cells.map(({ place: p, row, col, label, number }) => {
          const state = found.has(p.id)
            ? 'is-found'
            : missed.has(p.id)
              ? 'is-missed'
              : skipped?.has(p.id)
                ? 'is-skipped'
                : 'is-open'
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
