// Builds src/data/island-shapes.json: each island country's shape as an SVG
// path, for the island countries game. Run with: node scripts/gen-island-shapes.mjs
import { writeFileSync } from 'node:fs'
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoDistance, geoPath } from 'd3-geo'
import { countryFeatures, countryIds, polygonsOf } from './lib/country-shapes.mjs'

/** Island countries that share a land border on their island; every country with no land border is one too. */
const SHARED = ['GBR', 'IRL', 'HTI', 'DOM', 'PNG', 'IDN', 'TLS']
/** A continent, not an island country. */
const NOT_ISLAND = ['AUS']
/** The drawing's longer side, in SVG units. */
const SIZE = 100
/** Points closer than this (in SVG units) to the last one kept are dropped, to keep the file small. */
const STEP = 0.4
/** Land covering less than this share of the drawing is too scattered to recognise (Kiribati's atolls). */
const MIN_FILL = 0.01

const islands = countryIds()
  .filter((c) => (!c.bordered || SHARED.includes(c.id)) && !NOT_ISLAND.includes(c.id))
  .map((c) => c.id)
// The finest detail, so small islands keep their real coastlines.
const features = countryFeatures('10m')

const out = {}
for (const id of islands) {
  const fs = features.get(id)
  if (!fs) continue
  // Every island counts, but not specks, nor far-off islands of a country that is mostly one
  // island (Rodrigues for Mauritius), which would only shrink the main shape.
  const all = fs.flatMap((f) => polygonsOf(f.geometry))
  const polygon = (coordinates) => ({ type: 'Polygon', coordinates })
  const areas = all.map((c) => geoArea(polygon(c)))
  const total = areas.reduce((a, b) => a + b, 0)
  const largest = Math.max(...areas)
  const main = geoCentroid(polygon(all[areas.indexOf(largest)]))
  const near = (c) => largest < total / 2 || geoDistance(main, geoCentroid(polygon(c))) < 4 * Math.sqrt(largest)
  const shape = {
    type: 'Feature',
    properties: {},
    geometry: { type: 'MultiPolygon', coordinates: all.filter((c, i) => areas[i] >= total * 0.005 && near(c)) },
  }
  const [lon, lat] = geoCentroid(shape)
  const projection = geoAzimuthalEqualArea().rotate([-lon, -lat])
  const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(shape)
  const k = SIZE / Math.max(x1 - x0, y1 - y0)
  projection.scale(projection.scale() * k)
  const [[a0, b0], [a1, b1]] = geoPath(projection).bounds(shape)
  projection.translate([projection.translate()[0] - a0, projection.translate()[1] - b0])
  const w = Math.ceil(a1 - a0)
  const h = Math.ceil(b1 - b0)
  if (geoPath(projection).area(shape) / (SIZE * SIZE) < MIN_FILL) continue
  // Each ring projected, thinned to points at least STEP apart, and written to one decimal.
  const rings = shape.geometry.coordinates.flat().map((ring) => {
    const kept = []
    for (const p of ring.map((q) => projection(q))) {
      const last = kept.at(-1)
      if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= STEP) kept.push(p)
    }
    return kept
  })
  const d = rings
    .filter((ring) => ring.length >= 3)
    .map((ring) => `M${ring.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}Z`)
    .join('')
  out[id] = { w, h, d }
}

writeFileSync(new URL('../src/data/island-shapes.json', import.meta.url), JSON.stringify(out) + '\n')
console.log(
  `wrote ${Object.keys(out).length} of ${islands.length} island countries: ${islands.filter((i) => !out[i]).join(' ')} left out`,
)
