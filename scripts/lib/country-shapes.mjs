// Each of our countries' polygons from world-atlas, for the build scripts.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'

const require = createRequire(import.meta.url)

/** Our countries' ids, read from countries.ts (TypeScript, so read as text). */
export function countryIds() {
  const text = readFileSync(new URL('../../src/data/countries.ts', import.meta.url), 'utf8')
  return text
    .split(/\{\s*id: /)
    .slice(1)
    .map((entry) => ({
      id: entry.match(/^'(\w+)'/)[1],
      numeric: entry.match(/numeric: '(\d+)'/)?.[1],
      bordered: /borders:/.test(entry),
    }))
}

/** Polygons of a geometry as rings of [lon, lat]. */
export const polygonsOf = (g) =>
  g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []

/** world-atlas leaves a few disputed areas without ids; fold them into the country players expect. */
const UNNUMBERED = { Kosovo: 'UNK', Somaliland: 'SOM', 'N. Cyprus': 'CYP' }

/** Every country's atlas features, by our id, at world-atlas's 50m or finer 10m detail. */
export function countryFeatures(detail = '50m') {
  const atlas = require(`world-atlas/countries-${detail}.json`)
  const byNumeric = new Map(
    countryIds()
      .filter((r) => r.numeric)
      .map((r) => [r.numeric, r.id]),
  )
  const groups = new Map()
  for (const f of feature(atlas, atlas.objects.countries).features) {
    const id = f.id === undefined ? UNNUMBERED[f.properties.name] : byNumeric.get(String(f.id))
    if (!id) continue
    if (!groups.has(id)) groups.set(id, [])
    groups.get(id).push(f)
  }
  return groups
}
