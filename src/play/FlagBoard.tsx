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
  revealMissed: boolean
  onSelect: (id: string) => void
}

/** Every flag in the set, in a random order; the player names the highlighted one. */
export function FlagBoard({ order, flagUrl, found, current, latest, revealMissed, onSelect }: Props) {
  useEffect(() => {
    if (current) document.getElementById(`flag-${current}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [current])

  return (
    <ul className="flag-board" aria-label={`Flags: ${found.size} of ${order.length} named`}>
      {order.map((p) => {
        const state = found.has(p.id) ? 'is-found' : revealMissed ? 'is-missed' : 'is-open'
        const isCurrent = p.id === current && !revealMissed
        const classes = ['flag-tile', state, isCurrent && 'is-current', p.id === latest && 'is-latest']
        return (
          <li key={p.id} id={`flag-${p.id}`} className={classes.filter(Boolean).join(' ')}>
            <button
              type="button"
              className="flag-button"
              onClick={() => onSelect(p.id)}
              disabled={state !== 'is-open'}
              aria-current={isCurrent || undefined}
              aria-label={state === 'is-open' ? 'Name this flag' : `Flag of ${p.name}`}
            >
              <img className="flag-image" src={flagUrl(p.id)} alt="" loading="lazy" decoding="async" />
            </button>
            <span className="flag-name">{state === 'is-open' ? (isCurrent ? 'Name this flag' : '') : p.name}</span>
          </li>
        )
      })}
    </ul>
  )
}
