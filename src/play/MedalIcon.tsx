import type { Medal } from '../game/records'
import './MedalIcon.css'

/** A bronze, silver or gold disc, or the star: filled when won, a dashed outline when still to win. */
export function MedalIcon({ medal, won, size = 'md' }: { medal: Medal; won: boolean; size?: 'sm' | 'md' }) {
  return (
    <svg className={`medal-icon is-${medal}${won ? ' is-won' : ''} is-${size}`} viewBox="0 0 16 16" aria-hidden="true">
      {medal === 'star' ? (
        <path d="M8 1.2 10 5.6l4.8.5-3.6 3.2 1 4.7L8 11.6 3.8 14l1-4.7L1.2 6.1 6 5.6z" />
      ) : (
        <>
          <circle cx="8" cy="8" r="6.2" />
          <circle className="medal-icon-inner" cx="8" cy="8" r="3.4" />
        </>
      )}
    </svg>
  )
}
