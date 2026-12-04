import { geoCentroid, geoDistance, geoGraticule10, geoOrthographic, geoPath, geoInterpolate } from 'd3-geo'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import type { GlobeData, Place } from '../game/types'
import { coarsen } from './coarsen'
import { MAX_ZOOM } from './zoomPan'
import './MapBoard.css'

interface Props {
  globe: GlobeData
  places: Place[]
  found: ReadonlySet<string>
  latest?: string
  missed: ReadonlySet<string>
  /** Places never reached when the run ended: drawn gray, apart from the wrong ones. */
  skipped?: ReadonlySet<string>
  wrong?: string
  highlight?: string
  borders: boolean
  onPick?: (id: string) => void
  /** Extra controls drawn over the board, e.g. the map or globe switch. */
  controls?: ReactNode
}

/** A square frame, the globe filling it with a little room around the rim. */
const WIDTH = 600
const HEIGHT = 600
const RADIUS = 288
const MARKER_RADIUS = 4
/** Pointer travel, in screen pixels, before a press becomes a spin rather than a click. */
const SPIN_THRESHOLD = 5
const WHEEL_RATE = 0.0025
const BUTTON_STEP = 1.6
const SPIN_MS = 700
/** How long the globe must be still before full detail comes back. */
const SETTLE_MS = 160
const GRATICULE = geoGraticule10()

interface View {
  /** The point facing the player, [longitude, latitude]. */
  center: [number, number]
  k: number
}

const clampZoom = (k: number) => Math.min(Math.max(k, 1), MAX_ZOOM)
const clampLat = (lat: number) => Math.min(Math.max(lat, -85), 85)

/** A place's point on the globe, for spinning to it once it is named. */
function pointOf(shape: GlobeData['shapes'][number]): [number, number] | undefined {
  return shape.marker ?? (shape.area ? (geoCentroid(shape.area) as [number, number]) : undefined)
}

/**
 * Places on a globe: drag to spin it, wheel, pinch or the buttons to zoom.
 * A press that turns into a spin swallows the click that follows, so spinning
 * in Click mode never answers. When the player names a place on the far side,
 * the globe turns to show it.
 */
export function GlobeBoard({
  globe,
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
  const home: View = { center: globe.center, k: 1 }
  const [view, setView] = useState<View>(home)
  const svg = useRef<SVGSVGElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ startX: number; startY: number; spinning: boolean; pinch?: number }>(undefined)
  const swallowClick = useRef(false)
  const spin = useRef<number>(undefined)
  /** Where a running spin is heading. */
  const heading = useRef<[number, number]>(undefined)
  // While the globe moves it is drawn from rough shapes, so spinning stays smooth.
  const [moving, setMoving] = useState(false)
  const settle = useRef<number>(undefined)
  const rough = useMemo(
    () => ({
      areas: globe.shapes.map((s) => s.area && coarsen(s.area)),
      context: globe.context && coarsen(globe.context),
    }),
    [globe],
  )
  const nudge = () => {
    setMoving(true)
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => setMoving(false), SETTLE_MS)
  }

  const projection = useMemo(
    () =>
      geoOrthographic()
        .translate([WIDTH / 2, HEIGHT / 2])
        .scale(RADIUS * view.k)
        .rotate([-view.center[0], -view.center[1]])
        .clipExtent([
          [0, 0],
          [WIDTH, HEIGHT],
        ]),
    [view],
  )
  const path = useMemo(() => geoPath(projection), [projection])

  const stopSpin = () => {
    if (spin.current !== undefined) cancelAnimationFrame(spin.current)
    spin.current = undefined
  }

  /** Turn smoothly until `target` faces the player. */
  const spinTo = (target: [number, number]) => {
    stopSpin()
    heading.current = target
    const from = view.center
    const along = geoInterpolate(from, target)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / SPIN_MS)
      const eased = 1 - (1 - t) ** 3
      const [lon, lat] = along(eased)
      setView((v) => ({ ...v, center: [lon, clampLat(lat)] }))
      nudge()
      spin.current = t < 1 ? requestAnimationFrame(step) : undefined
    }
    spin.current = requestAnimationFrame(step)
  }

  // A place named out of sight: turn the globe to it, unless the player is busy clicking or spinning.
  useEffect(() => {
    if (!latest || onPick || gesture.current) return
    const shape = globe.shapes.find((s) => s.id === latest)
    const point = shape && pointOf(shape)
    // Mid-spin, judge against where the globe is heading, so a quick run of finds ends on the newest one.
    const facingNow = spin.current !== undefined && heading.current ? heading.current : view.center
    if (point && geoDistance(point, facingNow) > ((55 / 180) * Math.PI) / Math.sqrt(view.k)) spinTo(point)
    // Only a new find should turn the globe, not every spin of it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest])

  useEffect(
    () => () => {
      stopSpin()
      window.clearTimeout(settle.current)
    },
    [],
  )

  /** How many frame units one screen pixel is. */
  const frameScale = () => {
    const ctm = svg.current?.getScreenCTM()
    return ctm ? 1 / ctm.a : 1
  }

  // React's wheel listener is passive, so the page would scroll too; attach our own.
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
      setView((v) => ({ ...v, k: clampZoom(v.k * Math.exp(-delta * WHEEL_RATE)) }))
      nudge()
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    stopSpin()
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    swallowClick.current = false
    if (pointers.current.size === 1) {
      gesture.current = { startX: e.clientX, startY: e.clientY, spinning: false }
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      gesture.current = {
        startX: e.clientX,
        startY: e.clientY,
        spinning: true,
        pinch: Math.hypot(a.x - b.x, a.y - b.y),
      }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const last = pointers.current.get(e.pointerId)
    const g = gesture.current
    if (!last || !g) return
    if (!g.spinning && Math.hypot(e.clientX - g.startX, e.clientY - g.startY) > SPIN_THRESHOLD) {
      g.spinning = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (!g.spinning) return
    swallowClick.current = true
    nudge()
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

    if (pointers.current.size >= 2 && g.pinch) {
      const [a, b] = [...pointers.current.values()]
      const spread = Math.hypot(a.x - b.x, a.y - b.y)
      const factor = spread / g.pinch
      g.pinch = spread
      setView((v) => ({ ...v, k: clampZoom(v.k * factor) }))
      return
    }
    // The surface follows the pointer: a drag the globe's radius long turns it about a radian.
    const scale = frameScale()
    setView((v) => {
      const degrees = (180 / Math.PI / (RADIUS * v.k)) * scale
      const lon = v.center[0] - (e.clientX - last.x) * degrees
      return { ...v, center: [((lon + 540) % 360) - 180, clampLat(v.center[1] + (e.clientY - last.y) * degrees)] }
    })
  }

  const onPointerEnd = (e: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size === 0) gesture.current = undefined
    else if (gesture.current) gesture.current.pinch = undefined
  }

  /** Runs before the shapes' own click handlers, so a spin never counts as a pick. */
  const onClickCapture = (e: ReactMouseEvent) => {
    if (!swallowClick.current) return
    swallowClick.current = false
    e.stopPropagation()
    e.preventDefault()
  }

  const stateOf = (id: string) =>
    found.has(id) ? 'is-found' : missed.has(id) ? 'is-missed' : skipped?.has(id) ? 'is-skipped' : 'is-open'
  const classFor = (id: string) =>
    `shape ${stateOf(id)}${id === latest ? ' is-latest' : ''}${id === wrong ? ' is-wrong' : ''}${id === highlight ? ' is-highlight' : ''}`
  const pick = (id: string) => (onPick && stateOf(id) === 'is-open' ? () => onPick(id) : undefined)
  const titleFor = (id: string) => stateOf(id) !== 'is-open' && <title>{names.get(id)}</title>

  const contextArea = moving ? rough.context : globe.context
  const context = contextArea && path(contextArea)
  const contextPath = context && <path className="shape is-context" d={context} />
  /** Dots on the far side of the globe are hidden, like the land they mark. */
  const facing = (point: [number, number]) => geoDistance(point, view.center) < Math.PI / 2 - 0.02
  const zoomed = view.k > 1
  const moved = zoomed || view.center[0] !== home.center[0] || view.center[1] !== home.center[1]

  return (
    <div className="map-viewport">
      <svg
        ref={svg}
        className={`map-board is-globe${borders ? '' : ' no-borders'}${onPick ? ' is-pickable' : ''}${globe.bright ? ' is-bright' : ''}`}
        data-board="globe"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Globe: ${found.size} of ${places.length} named`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
      >
        <defs>
          <pattern id="missed-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" className="hatch-ground" />
            <line x1="0" y1="0" x2="0" y2="6" className="hatch-line" />
          </pattern>
        </defs>
        <path className="globe-sphere" d={path({ type: 'Sphere' }) ?? undefined} />
        <path className="globe-graticule" d={path(GRATICULE) ?? undefined} />
        {!globe.contextOnTop && contextPath}
        {globe.shapes.map(({ id }, i) => {
          const area = moving ? rough.areas[i] : globe.shapes[i].area
          const d = area && path(area)
          return d ? (
            <path key={`${id}-${i}`} d={d} className={classFor(id)} data-place={id} onClick={pick(id)}>
              {titleFor(id)}
            </path>
          ) : null
        })}
        {globe.contextOnTop && contextPath}
        <g>
          {globe.shapes.map(({ id, marker }, i) => {
            const point = marker && facing(marker) ? projection(marker) : null
            return point ? (
              <circle
                key={`dot-${id}-${i}`}
                cx={point[0]}
                cy={point[1]}
                r={MARKER_RADIUS}
                className={`${classFor(id)} is-marker`}
                data-place={id}
                onClick={pick(id)}
              >
                {titleFor(id)}
              </circle>
            ) : null
          })}
        </g>
        <path className="globe-rim" d={path({ type: 'Sphere' }) ?? undefined} />
      </svg>
      <div className="map-zoom" role="group" aria-label="Zoom">
        <button
          type="button"
          className="map-zoom-button"
          onClick={() => setView((v) => ({ ...v, k: clampZoom(v.k * BUTTON_STEP) }))}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className="map-zoom-button"
          onClick={() => setView((v) => ({ ...v, k: clampZoom(v.k / BUTTON_STEP) }))}
          disabled={!zoomed}
          aria-label="Zoom out"
        >
          −
        </button>
        {moved && (
          <button
            type="button"
            className="map-zoom-button is-reset"
            onClick={() => {
              stopSpin()
              setView(home)
            }}
          >
            Reset
          </button>
        )}
      </div>
      {controls}
    </div>
  )
}
