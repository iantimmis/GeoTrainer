import { MEDAL_NAMES, MEDALS, type Medal } from '../game/records'
import './Medals.css'

const HOW: Record<Medal, string> = {
  easy: 'name every place on Easy',
  normal: 'name every place on Normal',
  hard: 'name every place on Hard',
  star: 'name every place without a wrong click or pick',
}

/** Bronze, silver and gold for completing a set on Easy, Normal and Hard, and a star for a flawless run. */
export function Medals({ earned }: { earned: ReadonlySet<Medal> }) {
  return (
    <span className="medals" role="img" aria-label={label(earned)}>
      {MEDALS.map((m) => {
        const n = earned.has(m) ? 1 : 0
        return (
          <span
            key={m}
            className={`medal is-${m}${n > 0 ? ' is-won' : ''}`}
            title={`${MEDAL_NAMES[m]}: ${n > 0 ? 'won' : HOW[m]}`}
          >
            {m === 'star' ? (
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M6 .8 7.6 4.2l3.7.4-2.8 2.5.8 3.7L6 8.9 2.7 10.8l.8-3.7L.7 4.6l3.7-.4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <circle cx="6" cy="6" r="4.6" />
              </svg>
            )}
          </span>
        )
      })}
    </span>
  )
}

function label(earned: ReadonlySet<Medal>): string {
  const won = MEDALS.filter((m) => earned.has(m))
  return won.length === 0 ? 'No medals yet' : `Medals: ${won.map((m) => MEDAL_NAMES[m]).join(', ')}`
}
