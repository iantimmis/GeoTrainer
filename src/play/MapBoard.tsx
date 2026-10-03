import type { MapData, Place } from '../game/types'
import './MapBoard.css'

interface Props {
  map: MapData
  places: Place[]
  found: ReadonlySet<string>
  /** Most recent find, which gets the flood animation. */
  latest?: string
  /** Places shown as missed: given away mid-run, or everything unnamed once it ends. */
  missed: ReadonlySet<string>
  /** A place just clicked or dropped on wrongly, which flashes. */
  wrong?: string
  /** The place under a dragged name. */
  highlight?: string
  /** Hard mode hides the lines between places. */
  borders: boolean
  /** When set, open places can be clicked. */
  onPick?: (id: string) => void
}

export function MapBoard({ map, places, found, latest, missed, wrong, highlight, borders, onPick }: Props) {
  const names = new Map(places.map((p) => [p.id, p.hint ? `${p.name} (${p.hint})` : p.name]))
  const markerRadius = map.markerRadius ?? map.width / 140
  const stateOf = (id: string) => (found.has(id) ? 'is-found' : missed.has(id) ? 'is-missed' : 'is-open')
  const classFor = (id: string) =>
    `shape ${stateOf(id)}${id === latest ? ' is-latest' : ''}${id === wrong ? ' is-wrong' : ''}${id === highlight ? ' is-highlight' : ''}`
  const pick = (id: string) => (onPick && stateOf(id) === 'is-open' ? () => onPick(id) : undefined)
  const titleFor = (id: string) => stateOf(id) !== 'is-open' && <title>{names.get(id)}</title>
  return (
    <svg
      className={`map-board${borders ? '' : ' no-borders'}${onPick ? ' is-pickable' : ''}`}
      data-board="map"
      viewBox={`0 0 ${map.width} ${map.height}`}
      role="img"
      aria-label={`Map: ${found.size} of ${places.length} named`}
    >
      <defs>
        <pattern id="missed-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" className="hatch-ground" />
          <line x1="0" y1="0" x2="0" y2="6" className="hatch-line" />
        </pattern>
      </defs>
      {map.context && <path className="shape is-context" d={map.context} />}
      {map.shapes.map(({ id, d }, i) =>
        d ? (
          <path key={`${id}-${i}`} d={d} className={classFor(id)} data-place={id} onClick={pick(id)}>
            {titleFor(id)}
          </path>
        ) : null,
      )}
      {/* Markers sit in their own top layer so no neighbouring shape paints over them. */}
      <g>
        {map.shapes.map(({ id, marker }, i) =>
          marker ? (
            <circle
              key={`${id}-${i}`}
              cx={marker[0]}
              cy={marker[1]}
              r={markerRadius}
              className={`${classFor(id)} is-marker`}
              data-place={id}
              onClick={pick(id)}
            >
              {titleFor(id)}
            </circle>
          ) : null,
        )}
      </g>
    </svg>
  )
}
