import { geoAzimuthalEqualArea, geoCentroid, geoPath } from 'd3-geo'
import type { Feature, FeatureCollection } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { countries } from '../../data/countries'

const byNumeric = new Map(countries.filter((c) => c.numeric).map((c) => [c.numeric, c.id]))
/** world-atlas leaves a few disputed areas without ISO ids; fold them into the country players expect. */
const UNNUMBERED: Record<string, string> = { Kosovo: 'UNK', Somaliland: 'SOM', 'N. Cyprus': 'CYP' }

/**
 * Every country's outline on its own, each drawn in a projection centred on
 * that country so its shape isn't stretched. Small countries, which are
 * crude polygons at 1:50m, use their 1:10m outlines instead.
 */
export async function loadCountryOutlines(): Promise<Map<string, string[]>> {
  const [{ default: raw }, { default: small }] = await Promise.all([
    import('world-atlas/countries-50m.json'),
    import('../../data/small-countries-10m.json'),
  ])
  const topology = raw as unknown as Topology<{ countries: GeometryCollection }>
  const detailed = new Map((small as unknown as FeatureCollection).features.map((f) => [String(f.id), f]))
  // A country can be several features (Somalia and Somaliland); they share one projection.
  const parts = new Map<string, Feature[]>()
  for (const f of feature(topology, topology.objects.countries).features as Feature[]) {
    const name = (f.properties as { name?: string } | null)?.name ?? ''
    const id = f.id === undefined ? UNNUMBERED[name] : byNumeric.get(String(f.id))
    if (!id) continue
    parts.set(id, [...(parts.get(id) ?? []), detailed.get(String(f.id)) ?? f])
  }
  // Countries too small for the 1:50m atlas (Tuvalu) come only from the detailed set.
  for (const [numeric, f] of detailed) {
    const id = byNumeric.get(numeric)
    if (id && !parts.has(id)) parts.set(id, [f])
  }
  const outlines = new Map<string, string[]>()
  for (const [id, features] of parts) {
    const shape: FeatureCollection = { type: 'FeatureCollection', features }
    const [lon, lat] = geoCentroid(shape)
    const projection = geoAzimuthalEqualArea().rotate([-lon, -lat]).fitSize([400, 400], shape)
    const d = geoPath(projection)(shape)
    if (d) outlines.set(id, [d])
  }
  return outlines
}
