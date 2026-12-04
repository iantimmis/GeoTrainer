import { geoBounds, geoContains } from 'd3-geo'
import type { Feature, FeatureCollection, Polygon } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { MapData } from '../../game/types'
import { loadWorldOverlay } from '../worldOverlay'
import type { Island } from './islands'

/** Each landmass in the world's land, as its own polygon. */
async function landmasses(): Promise<Feature<Polygon>[]> {
  const { default: raw } = await import('world-atlas/land-50m.json')
  const topology = raw as unknown as Topology<{ land: GeometryCollection }>
  const land = feature(topology, topology.objects.land)
  return land.features.flatMap((f) =>
    f.geometry.type === 'MultiPolygon'
      ? f.geometry.coordinates.map((coordinates) => ({
          type: 'Feature' as const,
          properties: {},
          geometry: { type: 'Polygon' as const, coordinates },
        }))
      : f.geometry.type === 'Polygon'
        ? [{ type: 'Feature' as const, properties: {}, geometry: f.geometry }]
        : [],
  )
}

/** The landmass under a point, checking the cheap bounding box first. */
export async function findIslands(islands: Island[]): Promise<FeatureCollection<Polygon>> {
  const masses = (await landmasses()).map((f) => ({ f, box: geoBounds(f) }))
  const within = ([[x0, y0], [x1, y1]]: [[number, number], [number, number]], [x, y]: [number, number]) =>
    y >= y0 && y <= y1 && (x0 <= x1 ? x >= x0 && x <= x1 : x >= x0 || x <= x1)
  return {
    type: 'FeatureCollection',
    features: islands.flatMap(({ id, at }) => {
      const hit = masses.find(({ f, box }) => within(box, at) && geoContains(f, at))
      return hit ? [{ ...hit.f, id }] : []
    }),
  }
}

export async function loadIslandsMap(islands: Island[]): Promise<MapData> {
  return loadWorldOverlay(await findIslands(islands))
}
