import { geoPath, type GeoProjection } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { MapData } from '../game/types'

const WIDTH = 975
const PAD = 16
/** Regions smaller than this many square pixels also get a dot so they can be found. */
const MIN_VISIBLE_AREA = 40

/**
 * One country's states or provinces as findable shapes, fitted to a 975-wide
 * frame with the projection given, and the neighbouring countries drawn
 * around them for context.
 */
export async function loadRegionMap(
  regions: FeatureCollection,
  projection: GeoProjection,
  /** The country's ISO 3166 numeric code, so it is left out of the context. */
  countryId: string,
): Promise<MapData> {
  projection.fitWidth(WIDTH - 2 * PAD, regions)
  const fitted = geoPath(projection)
  const [[, y0], [, y1]] = fitted.bounds(regions)
  const height = Math.ceil(y1 - y0 + 2 * PAD)
  const [tx, ty] = projection.translate()
  projection.translate([tx + PAD, ty - y0 + PAD]).clipExtent([
    [0, 0],
    [WIDTH, height],
  ])
  const path = geoPath(projection)

  const { default: raw } = await import('world-atlas/countries-50m.json')
  const topology = raw as unknown as Topology<{ countries: GeometryCollection }>
  const neighbours = feature(topology, topology.objects.countries).features.filter((f) => f.id !== countryId)

  const shapes: MapData['shapes'] = regions.features.map((f) => {
    const tiny = path.area(f) < MIN_VISIBLE_AREA
    return { id: String(f.id), d: path(f) ?? '', marker: tiny ? path.centroid(f) : undefined }
  })
  return {
    width: WIDTH,
    height,
    shapes,
    context: neighbours.map((f) => path(f) ?? '').join(''),
    markerRadius: 4,
  }
}
