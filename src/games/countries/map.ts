import { geoAzimuthalEqualArea, geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo'
import type { Feature, FeatureCollection, MultiPoint } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { countries } from '../../data/countries'
import type { Country } from '../../data/types'
import type { MapData } from '../../game/types'

/** A region's view: the lon/lat box it must show and the frame it is drawn in. */
export interface Frame {
  /** [[west, south], [east, north]] in degrees; east may exceed 180 to cross the antimeridian. */
  bounds: [[number, number], [number, number]]
  width: number
  height: number
}

const ANTARCTICA = '010'
const PAD = 16
/** Shapes smaller than this many square pixels also get a dot so they can be seen and found. */
const MIN_VISIBLE_AREA = 40

/** world-atlas leaves a few disputed areas without ISO ids; fold them into the country players expect. */
const UNNUMBERED: Record<string, string> = {
  Kosovo: 'UNK',
  Somaliland: 'SOM',
  'N. Cyprus': 'CYP',
}

const byNumeric = new Map(countries.filter((c) => c.numeric).map((c) => [c.numeric, c.id]))

function boxOutline([[w, s], [e, n]]: Frame['bounds']): MultiPoint {
  const points: [number, number][] = []
  for (let x = w; x <= e; x += 2.5) points.push([x, s], [x, n])
  for (let y = s; y <= n; y += 2.5) points.push([w, y], [e, y])
  return { type: 'MultiPoint', coordinates: points }
}

function regionProjection(frame: Frame): GeoProjection {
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

/**
 * Project world-atlas countries for one set: set members become findable
 * shapes, everything else is drawn once as context land.
 */
export async function loadCountriesMap(set: Country[], frame: Frame | 'world'): Promise<MapData> {
  const { default: raw } = await import('world-atlas/countries-50m.json')
  const topology = raw as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
  const features = feature(topology, topology.objects.countries).features.filter((f) => f.id !== ANTARCTICA)

  const width = frame === 'world' ? 975 : frame.width
  const height = frame === 'world' ? 500 : frame.height
  const projection =
    frame === 'world'
      ? geoNaturalEarth1().fitExtent(
          [
            [PAD, PAD],
            [width - PAD, height - PAD],
          ],
          { type: 'FeatureCollection', features } as FeatureCollection,
        )
      : regionProjection(frame)
  const path = geoPath(projection)

  const inSet = new Set(set.map((c) => c.id))
  const drawn = new Set<string>()
  const shapes: MapData['shapes'] = []
  let context = ''

  for (const f of features as Feature[]) {
    const name = (f.properties as { name: string }).name
    const id = f.id === undefined ? UNNUMBERED[name] : byNumeric.get(String(f.id))
    const d = path(f)
    if (!d) continue
    if (!id || !inSet.has(id)) {
      context += d
      continue
    }
    const tiny = path.area(f) < MIN_VISIBLE_AREA && !drawn.has(id)
    shapes.push({ id, d, marker: tiny ? path.centroid(f) : undefined })
    drawn.add(id)
  }

  // Countries too small for the atlas at this scale (e.g. Tuvalu) still get a dot.
  for (const c of set) {
    if (drawn.has(c.id)) continue
    const point = projection([c.latlng[1], c.latlng[0]])
    if (point) shapes.push({ id: c.id, marker: point })
  }

  return { width, height, shapes, context, markerRadius: frame === 'world' ? 3.5 : 5 }
}
