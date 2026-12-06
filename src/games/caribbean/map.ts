import { geoMercator } from 'd3-geo'
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { MapData } from '../../game/types'
import { loadRegionMap } from '../regionMap'
import type { CaribbeanPlace } from './places'

type Shape = Feature<Polygon | MultiPolygon>

/** The polygons of a country that lie in a box, for islands drawn as part of a European country. */
function piecesWithin(country: Shape, [w, s, e, n]: [number, number, number, number]): Shape | undefined {
  const polys = country.geometry.type === 'Polygon' ? [country.geometry.coordinates] : country.geometry.coordinates
  const coordinates = polys.filter(([[[x, y]]]) => x >= w && x <= e && y >= s && y <= n)
  return coordinates.length
    ? { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates } }
    : undefined
}

/** Each Caribbean place's outline, from world-atlas's 1:50m countries. */
export async function findCaribbean(places: CaribbeanPlace[]): Promise<FeatureCollection> {
  const { default: raw } = await import('world-atlas/countries-50m.json')
  const topology = raw as unknown as Topology<{ countries: GeometryCollection }>
  const countries = new Map(
    feature(topology, topology.objects.countries).features.map((f) => [String(f.id), f as Shape]),
  )
  return {
    type: 'FeatureCollection',
    features: places.flatMap(({ id, atlas, within }) => {
      const country = countries.get(atlas)
      const shape = country && (within ? piecesWithin(country, within) : country)
      return shape ? [{ ...shape, id }] : []
    }),
  }
}

export async function loadCaribbeanMap(places: CaribbeanPlace[]): Promise<MapData> {
  return loadRegionMap(await findCaribbean(places), geoMercator(), '')
}
