import {
  geoAzimuthalEqualArea,
  geoBounds,
  geoMercator,
  geoNaturalEarth1,
  geoPath,
  type GeoPath,
  type GeoProjection,
} from 'd3-geo'
import type { Feature, FeatureCollection, LineString, MultiPoint } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { countries } from '../../data/countries'
import type { Country } from '../../data/types'
import type { Inset, MapData } from '../../game/types'

/** A region's view: the lon/lat box it must show and the frame it is drawn in. */
export interface Frame {
  /** [[west, south], [east, north]] in degrees; east may exceed 180 to cross the antimeridian. */
  bounds: [[number, number], [number, number]]
  width: number
  height: number
  insets?: InsetSpec[]
  /** Ring every small island, as insets do: for maps that are mostly scattered islands. */
  ringIslands?: boolean
}

/** A crowded area shown magnified in a column to the right of the map. */
export interface InsetSpec {
  label: string
  /** [[west, south], [east, north]] in degrees. */
  bounds: [[number, number], [number, number]]
}

/** The Lesser Antilles, magnified on the world map, so their island nations read as islands rather than a pile of dots. */
export const LESSER_ANTILLES: InsetSpec = {
  label: 'Lesser Antilles',
  bounds: [
    [-63.4, 10],
    [-59.2, 18.7],
  ],
}

const WORLD_INSETS: InsetSpec[] = [LESSER_ANTILLES]

/** Width of the inset column beside the map, in frame units. */
const INSET_COLUMN = { region: 260, world: 170 }
const INSET_GAP = 16

const ANTARCTICA = '010'
const PAD = 16
const INSET_PAD = 6
/** Only places under this many degrees across get a ring; a whole country like Switzerland reads fine on its own. */
const MAX_RING_SPAN = 2
/** On an islands map, only islands under this many frame units across get a ring. */
const MAX_RING_PIXELS = 90
/** Shapes smaller than this many square pixels also get a dot so they can be seen and found. */
const MIN_VISIBLE_AREA = 40
/** A tiny country whose pieces spread wider than this many frame units has been split by the map's edge. */
const WRAP_SPAN = 200

/** world-atlas leaves a few disputed areas without ISO ids; fold them into the country players expect. */
const UNNUMBERED: Record<string, string> = {
  Kosovo: 'UNK',
  Somaliland: 'SOM',
  'N. Cyprus': 'CYP',
}

const byNumeric = new Map(countries.filter((c) => c.numeric).map((c) => [c.numeric, c.id]))

/** Our country id for a world-atlas feature, if it is one of ours. */
export function countryIdOf(f: Feature): string | undefined {
  return f.id === undefined ? UNNUMBERED[(f.properties as { name: string }).name] : byNumeric.get(String(f.id))
}
const latlngOf = new Map(countries.map((c) => [c.id, c.latlng]))

/**
 * Where a tiny country's dot goes. Usually its centroid, but islands strewn
 * across the antimeridian (Kiribati, Fiji) are split between the map's two
 * edges, and averaging the halves lands the dot mid-ocean on the far side of
 * the world; those use the country's own coordinates instead.
 */
function markerFor(id: string, f: Feature, path: GeoPath): [number, number] {
  const [[x0], [x1]] = path.bounds(f)
  const point = latlngOf.get(id)
  const projection = path.projection() as GeoProjection | null
  if (x1 - x0 > WRAP_SPAN && point && projection) {
    const p = projection([point[1], point[0]])
    if (p) return p
  }
  return path.centroid(f)
}

function boxOutline([[w, s], [e, n]]: Frame['bounds']): MultiPoint {
  const points: [number, number][] = []
  for (let x = w; x <= e; x += 2.5) points.push([x, s], [x, n])
  for (let y = s; y <= n; y += 2.5) points.push([w, y], [e, y])
  return { type: 'MultiPoint', coordinates: points }
}

export function regionProjection(frame: Frame): GeoProjection {
  const [[w, s], [e, n]] = frame.bounds
  return geoAzimuthalEqualArea()
    .rotate([-(w + e) / 2, -(s + n) / 2])
    .fitExtent(
      [
        [PAD, PAD],
        [frame.width - PAD, frame.height - PAD],
      ],
      boxOutline(frame.bounds),
    )
}

/** Features drawn into one projection: findable shapes for the set, everything else as context. */
function drawLayer(
  features: Feature[],
  inSet: ReadonlySet<string>,
  path: GeoPath,
  inset?: InsetSpec,
  ringIslands = false,
) {
  const drawn = new Set<string>()
  const shapes: MapData['shapes'] = []
  let context = ''
  for (const f of features) {
    const id = countryIdOf(f)
    const d = path(f)
    if (!d) continue
    if (!id || !inSet.has(id)) {
      context += d
      continue
    }
    if ((inset ? within(f, inset.bounds) : ringIslands && hardToSee(f, path)) && small(f)) {
      // In an inset (or an islands map) every findable island gets a ring around it: easy to spot, easy to hit.
      const [[x0, y0], [x1, y1]] = path.bounds(f)
      const r = Math.max(Math.hypot(x1 - x0, y1 - y0) / 2 + 4, 8)
      shapes.push({ id, d, ring: [(x0 + x1) / 2, (y0 + y1) / 2, r] })
    } else if (inset) {
      // Mainland cut off at the inset's edge: findable, but already easy to see on the main map.
      shapes.push({ id, d })
    } else {
      const tiny = path.area(f) < MIN_VISIBLE_AREA && !drawn.has(id)
      shapes.push({ id, d, marker: tiny ? markerFor(id, f, path) : undefined })
    }
    drawn.add(id)
  }
  return { shapes, context, drawn }
}

/** Whether a feature lies entirely inside a lon/lat box. */
function within(f: Feature, [[west, south], [east, north]]: InsetSpec['bounds']): boolean {
  const [[x0, y0], [x1, y1]] = geoBounds(f)
  return x0 >= west && x1 <= east && y0 >= south && y1 <= north
}

function small(f: Feature): boolean {
  const [[x0, y0], [x1, y1]] = geoBounds(f)
  return Math.hypot(x1 - x0, y1 - y0) < MAX_RING_SPAN
}

/** On an islands map, an island big enough to click comfortably (e.g. Trinidad) needs no ring. */
function hardToSee(f: Feature, path: GeoPath): boolean {
  const [[x0, y0], [x1, y1]] = path.bounds(f)
  return Math.hypot(x1 - x0, y1 - y0) < MAX_RING_PIXELS
}

type Box = [number, number, number, number]

/**
 * Stack inset boxes in a column starting at `left`, each as tall as its area
 * needs at the column's width, centred vertically in the frame.
 */
function layoutInsets(specs: InsetSpec[], left: number, column: number, height: number): Box[] {
  const width = column - 2 * INSET_GAP
  const heights = specs.map((spec) => {
    const outline = boxOutline(spec.bounds)
    const [[, y0], [, y1]] = geoPath(geoMercator().fitWidth(width - 2 * INSET_PAD, outline)).bounds(outline)
    return Math.min(y1 - y0 + 2 * INSET_PAD, height - 2 * INSET_GAP)
  })
  const total = heights.reduce((a, b) => a + b, 0) + INSET_GAP * (specs.length - 1)
  let y = Math.max(INSET_GAP, (height - total) / 2)
  return heights.map((h) => {
    const box: Box = [left + INSET_GAP, y, width, h]
    y += h + INSET_GAP
    return box
  })
}

/** A magnified box for a crowded area, drawn in the inset column. */
function drawInset(features: Feature[], inSet: ReadonlySet<string>, spec: InsetSpec, box: Box, main: GeoPath): Inset {
  const [x, y, w, h] = box
  const projection = geoMercator()
    .fitExtent(
      [
        [x + INSET_PAD, y + INSET_PAD],
        [x + w - INSET_PAD, y + h - INSET_PAD],
      ],
      boxOutline(spec.bounds),
    )
    .clipExtent([
      [x, y],
      [x + w, y + h],
    ])
  const { shapes, context } = drawLayer(features, inSet, geoPath(projection), spec)
  const [[west, south], [east, north]] = spec.bounds
  const area: LineString = {
    type: 'LineString',
    coordinates: [
      [west, south],
      [east, south],
      [east, north],
      [west, north],
      [west, south],
    ],
  }
  return { label: spec.label, box, shapes, context, source: main(area) ?? undefined }
}

/**
 * Project world-atlas countries for one set: set members become findable
 * shapes, everything else is drawn once as context land. Crowded areas get
 * magnified insets, and their countries drop their dots on the main map.
 */
export async function loadCountriesMap(set: Country[], frame: Frame | 'world'): Promise<MapData> {
  const { default: raw } = await import('world-atlas/countries-50m.json')
  const topology = raw as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
  const features = feature(topology, topology.objects.countries).features.filter(
    (f) => f.id !== ANTARCTICA,
  ) as Feature[]

  const mapWidth = frame === 'world' ? 975 : frame.width
  const height = frame === 'world' ? 500 : frame.height
  const specs = frame === 'world' ? WORLD_INSETS : (frame.insets ?? [])
  const column = specs.length === 0 ? 0 : INSET_COLUMN[frame === 'world' ? 'world' : 'region']
  const width = mapWidth + column
  const projection = (
    frame === 'world'
      ? geoNaturalEarth1().fitExtent(
          [
            [PAD, PAD],
            [mapWidth - PAD, height - PAD],
          ],
          { type: 'FeatureCollection', features } as FeatureCollection,
        )
      : regionProjection(frame)
  ).clipExtent([
    [0, 0],
    [mapWidth, height],
  ])

  const inSet = new Set(set.map((c) => c.id))
  const path = geoPath(projection)
  const boxes = layoutInsets(specs, mapWidth, column, height)
  const insets = specs.map((spec, i) => drawInset(features, inSet, spec, boxes[i], path))
  const inInset = new Set(insets.flatMap((inset) => inset.shapes.filter((s) => s.ring).map((s) => s.id)))

  const ringIslands = frame !== 'world' && frame.ringIslands === true
  const { shapes, context, drawn } = drawLayer(features, inSet, path, undefined, ringIslands)
  for (const shape of shapes) if (inInset.has(shape.id)) shape.marker = undefined

  // Countries too small for the atlas at this scale (e.g. Tuvalu) still get a dot.
  for (const c of set) {
    if (drawn.has(c.id)) continue
    const point = projection([c.latlng[1], c.latlng[0]])
    if (point) shapes.push({ id: c.id, marker: point })
  }

  return { width, height, mapWidth, shapes, context, insets, markerRadius: frame === 'world' ? 4 : 7 }
}
