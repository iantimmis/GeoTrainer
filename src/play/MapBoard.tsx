import type { ReactNode } from 'react'
import type { MapData, Place } from '../game/types'
import { useZoomPan } from './useZoomPan'
import './MapBoard.css'

interface Props {
  map: MapData
  places: Place[]
  found: ReadonlySet<string>
  /** Most recent find, which gets the flood animation. */
  latest?: string
  /** Places shown as missed: given away mid-run, or everything unnamed once it ends. */
  missed: ReadonlySet<string>
  /** Places never reached when the run ended: drawn gray, apart from the wrong ones. */
  skipped?: ReadonlySet<string>
  /** A place just clicked or dropped on wrongly, which flashes. */
  wrong?: string
  /** The place under a dragged name. */
  highlight?: string
  /** Hard mode hides the lines between places. */
  borders: boolean
  /** When set, open places can be clicked. */
  onPick?: (id: string) => void
  /** Extra controls drawn over the board, e.g. the map or globe switch. */
  controls?: ReactNode
}

export function MapBoard({
  map,
  places,
  found,
  latest,
  missed,
  skipped,
  wrong,
  highlight,
  borders,
  onPick,
  controls,
}: Props) {
  const names = new Map(places.map((p) => [p.id, p.hint ? `${p.name} (${p.hint})` : p.name]))
  const { svg, view, zoomed, handlers, zoomIn, zoomOut, reset } = useZoomPan(map.width, map.height)
  // Dots keep their size on screen as the map zooms, so they stop covering their neighbours.
  const markerRadius = (map.markerRadius ?? map.width / 140) / view.k
  const mapWidth = map.mapWidth ?? map.width
  const stateOf = (id: string) =>
    found.has(id) ? 'is-found' : missed.has(id) ? 'is-missed' : skipped?.has(id) ? 'is-skipped' : 'is-open'
  const classFor = (id: string) =>
    `shape ${stateOf(id)}${id === latest ? ' is-latest' : ''}${id === wrong ? ' is-wrong' : ''}${id === highlight ? ' is-highlight' : ''}`
  const pick = (id: string) => (onPick && stateOf(id) === 'is-open' ? () => onPick(id) : undefined)

  /** Context land, then findable shapes, then dots in their own top layer so nothing paints over them. */
  const layer = (shapes: MapData['shapes'], context?: string, onTop = false) => (
    <>
      {context && !onTop && <path className="shape is-context" d={context} />}
      {shapes.map(({ id, d }, i) =>
        d ? (
          <path key={`${id}-${i}`} d={d} className={classFor(id)} data-place={id} onClick={pick(id)}>
            {titleFor(id)}
          </path>
        ) : null,
      )}
      {context && onTop && <path className="shape is-context" d={context} />}
      <g>
        {shapes.map(({ id, ring }, i) =>
          ring ? (
            <circle
              key={`ring-${id}-${i}`}
              cx={ring[0]}
              cy={ring[1]}
              r={ring[2]}
              className={`${classFor(id)} is-ring`}
              data-place={id}
              onClick={pick(id)}
            >
              {titleFor(id)}
            </circle>
          ) : null,
        )}
        {shapes.map(({ id, marker }, i) =>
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
    </>
  )
  const titleFor = (id: string) => stateOf(id) !== 'is-open' && <title>{names.get(id)}</title>
  return (
    <div className="map-viewport">
      <svg
        ref={svg}
        className={`map-board${borders ? '' : ' no-borders'}${onPick ? ' is-pickable' : ''}${zoomed ? ' is-zoomed' : ''}${map.bright ? ' is-bright' : ''}`}
        data-board="map"
        viewBox={`0 0 ${map.width} ${map.height}`}
        role="img"
        aria-label={`Map: ${found.size} of ${places.length} named`}
        {...handlers}
      >
        <defs>
          <pattern id="missed-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" className="hatch-ground" />
            <line x1="0" y1="0" x2="0" y2="6" className="hatch-line" />
          </pattern>
          {/* Land cut off at the main map's edge fades into the sea instead of ending in a hard line. */}
          <linearGradient id="fade-x">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.03" stopColor="#fff" />
            <stop offset="0.97" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <linearGradient id="fade-y" x2="0" y2="1">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.03" stopColor="#fff" />
            <stop offset="0.97" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id="map-fade-x" maskUnits="userSpaceOnUse">
            <rect width={mapWidth} height={map.height} fill="url(#fade-x)" />
          </mask>
          <mask id="map-fade-y" maskUnits="userSpaceOnUse">
            <rect width={mapWidth} height={map.height} fill="url(#fade-y)" />
          </mask>
        </defs>
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <g mask="url(#map-fade-x)">
            <g mask="url(#map-fade-y)">
              {layer(map.shapes, map.context, map.contextOnTop)}
              {map.lines && <path className="map-lines" d={map.lines} />}
            </g>
          </g>
          {map.insets?.map(({ source, label }) => source && <path key={label} className="inset-source" d={source} />)}
          {map.insets?.map(({ label, box: [x, y, w, h], shapes, context }) => (
            <g key={label} className="map-inset">
              <rect className="inset-frame" x={x} y={y} width={w} height={h} rx={3} />
              {layer(shapes, context)}
              <text className="inset-label" x={x + 8} y={y + 18}>
                {label}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <div className="map-zoom" role="group" aria-label="Zoom">
        <button type="button" className="map-zoom-button" onClick={zoomIn} aria-label="Zoom in">
          +
        </button>
        <button type="button" className="map-zoom-button" onClick={zoomOut} disabled={!zoomed} aria-label="Zoom out">
          −
        </button>
        {zoomed && (
          <button type="button" className="map-zoom-button is-reset" onClick={reset}>
            Reset
          </button>
        )}
      </div>
      {controls}
    </div>
  )
}
