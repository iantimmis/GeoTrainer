import { geoArea, geoBounds, geoPath } from 'd3-geo'
import type { Feature, MultiPolygon, Polygon } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { countries } from '../../data/countries'
import type { Country } from '../../data/types'
import type { MapData } from '../../game/types'
import { countryIdOf, loadCountriesMap, regionProjection, type Frame } from '../countries/map'

type Box = [[number, number], [number, number]]

const WIDTH = 900
/** Every box is at least this many degrees across, so tiny countries still sit among their neighbours. */
const MIN_SPAN = 5
/** A neighbour too big to show whole (Russia beside Norway) is cut off this many target-widths away. */
const REACH = 0.9
/** A target smaller than this many square frame units gets a dot too, so it can be seen. */
const MIN_FOCUS_AREA = 60

/** A country's largest piece, so overseas territories (French Guiana) don't stretch the view. */
export function mainland(f: Feature): Feature {
  const g = f.geometry as Polygon | MultiPolygon
  if (g.type !== 'MultiPolygon') return f
  const pieces = g.coordinates.map((coordinates) => ({ type: 'Polygon', coordinates }) as Polygon)
  const largest = pieces.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a))
  return { ...f, geometry: largest }
}

/** A feature's lon/lat box, with east past 180 when it crosses the antimeridian. */
export function boundsOf(f: Feature): Box {
  const [[w, s], [e, n]] = geoBounds(f)
  return [
    [w, s],
    [e < w ? e + 360 : e, n],
  ]
}

/**
 * The view for one country and its neighbours: the country's own box grown
 * by its size, then stretched to take in each neighbour as far as that reach.
 */
export function frameFor(target: Feature, neighbours: Feature[]): Box {
  const [[w, s], [e, n]] = boundsOf(mainland(target))
  const span = Math.max(e - w, n - s, MIN_SPAN)
  const cx = (w + e) / 2
  const cy = (s + n) / 2
  const half = Math.max(e - w, MIN_SPAN) / 2 + span * REACH
  const halfY = Math.max(n - s, MIN_SPAN) / 2 + span * REACH
  const reach: Box = [
    [cx - half, cy - halfY],
    [cx + half, cy + halfY],
  ]
  const box: Box = [
    [cx - Math.max(e - w, MIN_SPAN) / 2, cy - Math.max(n - s, MIN_SPAN) / 2],
    [cx + Math.max(e - w, MIN_SPAN) / 2, cy + Math.max(n - s, MIN_SPAN) / 2],
  ]
  for (const f of neighbours) {
    let [[nw, ns], [ne, nn]] = boundsOf(mainland(f))
    // Put the neighbour on the same side of the antimeridian as the target.
    if (nw - cx > 180) [nw, ne] = [nw - 360, ne - 360]
    if (cx - ne > 180) [nw, ne] = [nw + 360, ne + 360]
    box[0][0] = Math.min(box[0][0], Math.max(nw, reach[0][0]))
    box[0][1] = Math.min(box[0][1], Math.max(ns, reach[0][1]))
    box[1][0] = Math.max(box[1][0], Math.min(ne, reach[1][0]))
    box[1][1] = Math.max(box[1][1], Math.min(nn, reach[1][1]))
  }
  // A little sea or land around the edges.
  const padX = (box[1][0] - box[0][0]) * 0.08
  const padY = (box[1][1] - box[0][1]) * 0.08
  return [
    [box[0][0] - padX, Math.max(-85, box[0][1] - padY)],
    [box[1][0] + padX, Math.min(85, box[1][1] + padY)],
  ]
}

/** A frame about as tall as the box is, on the ground, for its width. */
export function frameOf(bounds: Box): Frame {
  const [[w, s], [e, n]] = bounds
  const mid = (((s + n) / 2) * Math.PI) / 180
  const ratio = (n - s) / Math.max(1, (e - w) * Math.cos(mid))
  return { bounds, width: WIDTH, height: Math.round(Math.min(760, Math.max(440, WIDTH * ratio))) }
}

const circle = ([x, y]: [number, number], r: number) =>
  `M${x - r},${y}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0Z`

/** The country lit up in the middle, its neighbours to find around it, the rest of the world as context. */
export async function loadBordersMap(country: Country): Promise<MapData> {
  const { default: raw } = await import('world-atlas/countries-50m.json')
  const topology = raw as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
  const features = feature(topology, topology.objects.countries).features as Feature[]
  const byId = new Map<string, Feature>()
  for (const f of features) {
    const id = countryIdOf(f)
    if (id && !byId.has(id)) byId.set(id, f)
  }
  const target = byId.get(country.id)
  const neighbours = (country.borders ?? []).flatMap((id) => byId.get(id) ?? [])
  const set = countries.filter((c) => country.borders?.includes(c.id))
  if (!target)
    return loadCountriesMap(
      set,
      frameOf([
        [-20, -40],
        [60, 70],
      ]),
    )

  const frame = frameOf(frameFor(target, neighbours))
  const map = await loadCountriesMap(set, frame)
  const path = geoPath(
    regionProjection(frame).clipExtent([
      [0, 0],
      [frame.width, frame.height],
    ]),
  )
  let focus = path(target) ?? ''
  if (path.area(target) < MIN_FOCUS_AREA) focus += circle(path.centroid(target), 7)
  return { ...map, focus }
}
