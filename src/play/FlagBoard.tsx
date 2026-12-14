import { useEffect } from 'react'
import type { Place } from '../game/types'
import './FlagBoard.css'

interface Props {
  order: Place[]
  flagUrl: (id: string) => string
  found: ReadonlySet<string>
  /** The flag the player is being asked to name. */
  current?: string
  latest?: string
  missed: ReadonlySet<string>
  /** Places never reached when the run ended: drawn gray, apart from the wrong ones. */
  skipped?: ReadonlySet<string>
  wrong?: string
  /** The flag under a dragged name. */
  highlight?: string
  /** Click mode: the click is an answer, not a choice of which flag to name. */
  picking: boolean
  onSelect: (id: string) => void
  /** What each picture is called: "flag" unless given. */
  item?: string
}

/** Every flag in the set, in a random order; the player names the highlighted one. */
export function FlagBoard({
  order,
  flagUrl,
  found,
  current,
  latest,
  missed,
  skipped,
  wrong,
  highlight,
  picking,
  onSelect,
  item = 'flag',
}: Props) {
  useEffect(() => {
    if (current) document.getElementById(`flag-${current}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [current])

  const asked = order.find((p) => p.id === current)
  return (
    <div className="flag-stage">
      {asked && (
        <figure className="flag-asked" aria-live="polite">
          <img key={asked.id} className="flag-asked-image" src={flagUrl(asked.id)} alt={`The ${item} to name`} />
          <figcaption className="flag-asked-caption">Name this {item}</figcaption>
        </figure>
      )}
      <ul
        className="flag-board"
        aria-label={`${item[0].toUpperCase()}${item.slice(1)}s: ${found.size} of ${order.length} named`}
      >
        {order.map((p) => {
          const state = found.has(p.id)
            ? 'is-found'
            : missed.has(p.id)
              ? 'is-missed'
              : skipped?.has(p.id)
                ? 'is-skipped'
                : 'is-open'
          const isCurrent = p.id === current
          const classes = [
            'flag-tile',
            state,
            isCurrent && 'is-current',
            p.id === latest && 'is-latest',
            p.id === wrong && 'is-wrong',
            p.id === highlight && 'is-highlight',
          ]
          return (
            <li key={p.id} id={`flag-${p.id}`} className={classes.filter(Boolean).join(' ')}>
              <button
                type="button"
                className="flag-button"
                onClick={() => onSelect(p.id)}
                disabled={state !== 'is-open'}
                aria-current={isCurrent || undefined}
                data-place={p.id}
                aria-label={
                  state === 'is-open'
                    ? picking
                      ? `Pick this ${item}`
                      : `Name this ${item}`
                    : `${item[0].toUpperCase()}${item.slice(1)} of ${p.name}`
                }
              >
                <img className="flag-image" src={flagUrl(p.id)} alt="" loading="lazy" decoding="async" />
              </button>
              <span className="flag-name">{state === 'is-open' ? '' : p.name}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
