import { geoNaturalEarth1, geoPath } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { MapData } from '../game/types'

const WIDTH = 975
const HEIGHT = 500
const PAD = 16
/** Shapes smaller than this many square pixels also get a dot so they can be found. */
const MIN_VISIBLE_AREA = 60

/**
 * Natural Earth areas (seas, mountain ranges) drawn as findable shapes on a
 * world map, with the world's land as context: under them, or over them when
 * the areas are water and the coastline should stay crisp.
 */
export async function loadWorldOverlay(
  areas: FeatureCollection,
  { landOnTop = false, bright = false } = {},
): Promise<MapData> {
  const { default: raw } = await import('world-atlas/land-50m.json')
  const topology = raw as unknown as Topology<{ land: GeometryCollection }>
  const land = feature(topology, topology.objects.land)
  const projection = geoNaturalEarth1()
    .fitExtent(
      [
        [PAD, PAD],
        [WIDTH - PAD, HEIGHT - PAD],
      ],
      { type: 'Sphere' },
    )
    .clipExtent([
      [0, 0],
      [WIDTH, HEIGHT],
    ])
  const path = geoPath(projection)

  const shapes: MapData['shapes'] = []
  for (const f of areas.features) {
    const d = path(f)
    if (!d) continue
    const tiny = path.area(f) < MIN_VISIBLE_AREA
    shapes.push({ id: String(f.id), d, marker: tiny ? path.centroid(f) : undefined })
  }
  return {
    width: WIDTH,
    height: HEIGHT,
    shapes,
    context: path(land) ?? undefined,
    contextOnTop: landOnTop,
    bright,
    markerRadius: 4,
  }
}
