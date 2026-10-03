import type { MapData, Place } from '../game/types'
import './MapBoard.css'

interface Props {
  map: MapData
  places: Place[]
  found: ReadonlySet<string>
  /** Most recent find, which gets the flood animation. */
  latest?: string
  /** Show what was never named once the run is over. */
  revealMissed: boolean
}

export function MapBoard({ map, places, found, latest, revealMissed }: Props) {
  const names = new Map(places.map((p) => [p.id, p.name]))
  const markerRadius = map.markerRadius ?? map.width / 140
  return (
    <svg
      className="map-board"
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
      {map.shapes.map(({ id, d, marker }, i) => {
        const state = found.has(id) ? 'is-found' : revealMissed ? 'is-missed' : 'is-open'
        const className = `shape ${state}${id === latest ? ' is-latest' : ''}`
        const title = state !== 'is-open' && <title>{names.get(id)}</title>
        return (
          <g key={`${id}-${i}`}>
            {d && (
              <path d={d} className={className}>
                {title}
              </path>
            )}
            {marker && (
              <circle cx={marker[0]} cy={marker[1]} r={markerRadius} className={`${className} is-marker`}>
                {title}
              </circle>
            )}
          </g>
        )
      })}
    </svg>
  )
}
