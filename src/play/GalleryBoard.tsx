import type { Place } from '../game/types'
import './GalleryBoard.css'

interface Props {
  places: Place[]
  imageUrl: (id: string) => string
  label: (id: string) => string
  found: ReadonlySet<string>
  latest?: string
  missed: ReadonlySet<string>
  /** Places never reached when the run ended: drawn gray, apart from the wrong ones. */
  skipped?: ReadonlySet<string>
  wrong?: string
  highlight?: string
  /** Show each picture's silhouette before it is named; hard mode hides them. */
  silhouettes: boolean
  /** When set, open slots can be clicked. */
  onPick?: (id: string) => void
}

/** Numbered slots in set order; each picture is a silhouette until named, then shows in full. */
export function GalleryBoard({
  places,
  imageUrl,
  label,
  found,
  latest,
  missed,
  skipped,
  wrong,
  highlight,
  silhouettes,
  onPick,
}: Props) {
  return (
    <ol
      className={`gallery-board${silhouettes ? '' : ' no-silhouettes'}`}
      aria-label={`${found.size} of ${places.length} named`}
    >
      {places.map((p) => {
        const state = found.has(p.id)
          ? 'is-found'
          : missed.has(p.id)
            ? 'is-missed'
            : skipped?.has(p.id)
              ? 'is-skipped'
              : 'is-open'
        const classes = [
          'gallery-slot',
          state,
          p.id === latest && 'is-latest',
          p.id === wrong && 'is-wrong',
          p.id === highlight && 'is-highlight',
        ]
        return (
          <li key={p.id} className={classes.filter(Boolean).join(' ')}>
            <button
              type="button"
              className="gallery-button"
              data-place={p.id}
              disabled={!onPick || state !== 'is-open'}
              onClick={() => onPick?.(p.id)}
              aria-label={state === 'is-open' ? `Slot ${label(p.id)}` : p.name}
            >
              <img className="gallery-image" src={imageUrl(p.id)} alt="" loading="lazy" decoding="async" />
            </button>
            <span className="gallery-number tabular">{label(p.id)}</span>
            <span className="gallery-name">{state === 'is-open' ? '' : p.name}</span>
          </li>
        )
      })}
    </ol>
  )
}
