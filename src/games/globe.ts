import { geoArea, geoCentroid } from 'd3-geo'
import type { Feature, FeatureCollection } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { Country } from '../data/types'
import type { GlobeData } from '../game/types'
import { countryIdOf } from './countries/map'

/** Places smaller than this many steradians also get a dot (about 15,000 km², Bahamas-sized). */
const MIN_VISIBLE_AREA = 4e-4
const ANTARCTICA = '010'

/** Where a globe of the whole world faces first: Africa and Europe, with the Americas and Asia on the rims. */
const WORLD_CENTER: [number, number] = [15, 20]

async function worldCountries(): Promise<Feature[]> {
  const { default: raw } = await import('world-atlas/countries-50m.json')
  const topology = raw as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
  return feature(topology, topology.objects.countries).features.filter((f) => f.id !== ANTARCTICA) as Feature[]
}

/**
 * Countries on a globe: the set's countries are findable, every other country
 * is context land. `idFor` files a country under another id, e.g. its language.
 * Tiny countries, and ones too small for the atlas (Tuvalu), get a dot at the
 * country's own coordinates, which never straddle the antimeridian.
 */
export async function loadCountriesGlobe(
  set: Country[],
  { world = false, idFor = (id: string) => id }: { world?: boolean; idFor?: (id: string) => string } = {},
): Promise<GlobeData> {
  const features = await worldCountries()
  const inSet = new Map(set.map((c) => [c.id, c]))
  const shapes: GlobeData['shapes'] = []
  const context: Feature[] = []
  const drawn = new Set<string>()
  for (const f of features) {
    const id = countryIdOf(f)
    const country = id ? inSet.get(id) : undefined
    if (!id || !country) {
      context.push(f)
      continue
    }
    const tiny = geoArea(f) < MIN_VISIBLE_AREA && !drawn.has(id)
    shapes.push({ id: idFor(id), area: f, marker: tiny ? [country.latlng[1], country.latlng[0]] : undefined })
    drawn.add(id)
  }
  for (const c of set) if (!drawn.has(c.id)) shapes.push({ id: idFor(c.id), marker: [c.latlng[1], c.latlng[0]] })

  const center = world
    ? WORLD_CENTER
    : (geoCentroid({ type: 'MultiPoint', coordinates: set.map((c) => [c.latlng[1], c.latlng[0]]) }) as [number, number])
  return { shapes, context: { type: 'FeatureCollection', features: context }, center }
}

/** Natural Earth areas (seas, mountain ranges) on a globe, with the world's land as context. */
export async function loadOverlayGlobe(
  areas: FeatureCollection,
  { landOnTop = false, bright = false } = {},
): Promise<GlobeData> {
  const { default: raw } = await import('world-atlas/land-50m.json')
  const topology = raw as unknown as Topology<{ land: GeometryCollection }>
  const land = feature(topology, topology.objects.land)
  const shapes = areas.features.map((f) => ({
    id: String(f.id),
    area: f,
    marker: geoArea(f) < MIN_VISIBLE_AREA ? (geoCentroid(f) as [number, number]) : undefined,
  }))
  return { shapes, context: land, contextOnTop: landOnTop, bright, center: WORLD_CENTER }
}
