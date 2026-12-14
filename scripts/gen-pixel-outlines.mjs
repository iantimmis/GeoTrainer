// Builds src/data/pixel-outlines.json: every country's outline as a coarse grid
// of pixels, for the pixelated outlines game. Run with: node scripts/gen-pixel-outlines.mjs
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoDistance } from 'd3-geo'
import { feature } from 'topojson-client'

const require = createRequire(import.meta.url)
const atlas = require('world-atlas/countries-50m.json')
// countries.ts is TypeScript; read each entry's id and numeric code straight from its text.
const text = readFileSync(new URL('../src/data/countries.ts', import.meta.url), 'utf8')
const rows = text
  .split(/\{\s*id: /)
  .slice(1)
  .map((entry) => ({ id: entry.match(/^'(\w+)'/)[1], numeric: entry.match(/numeric: '(\d+)'/)?.[1] }))
const byNumeric = new Map(rows.filter((r) => r.numeric).map((r) => [r.numeric, r.id]))
const UNNUMBERED = { Kosovo: 'UNK', Somaliland: 'SOM', 'N. Cyprus': 'CYP' }

/** Samples across each cell, to measure how much of it is land. */
const SAMPLES = 4
/** A cell this full of land is drawn. */
const COVER = 0.25

/** Cells across the shape's longer side. */
const SIZE = 18
/** A country with fewer filled cells than this is too scattered to read as pixels. */
const MIN_CELLS = 10

const features = feature(atlas, atlas.objects.countries).features
const groups = new Map()
for (const f of features) {
  const id = f.id === undefined ? UNNUMBERED[f.properties.name] : byNumeric.get(String(f.id))
  if (!id) continue
  if (!groups.has(id)) groups.set(id, [])
  groups.get(id).push(f)
}

/** Polygons of a feature as rings of [lon, lat]. */
const polygonsOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])

/** Even-odd point in polygon over every ring, so holes stay empty. */
function inside([x, y], rings) {
  let hit = false
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i]
      const [xj, yj] = ring[j]
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
    }
  return hit
}

const out = {}
for (const [id, fs] of groups) {
  // Drop specks (Easter Island for Chile) and far-off pieces (French Guiana for France),
  // unless the country is islands throughout.
  const all = fs.flatMap((f) => polygonsOf(f.geometry))
  const polygon = (coordinates) => ({ type: 'Polygon', coordinates })
  const areas = all.map((coordinates) => geoArea(polygon(coordinates)))
  const total = areas.reduce((a, b) => a + b, 0)
  const largest = Math.max(...areas)
  const main = geoCentroid(polygon(all[areas.indexOf(largest)]))
  const mainland = largest >= total / 2
  const keep = (coordinates, i) =>
    mainland
      ? areas[i] >= total * 0.01 && geoDistance(main, geoCentroid(polygon(coordinates))) < 3 * Math.sqrt(largest)
      : areas[i] >= total * 0.002
  const geometry = { type: 'MultiPolygon', coordinates: all.filter(keep) }
  const shape = { type: 'Feature', properties: {}, geometry }
  const [lon, lat] = geoCentroid(shape)
  const projection = geoAzimuthalEqualArea().rotate([-lon, -lat])
  const polygons = geometry.coordinates.map((rings) => rings.map((ring) => ring.map((p) => projection(p))))
  const points = polygons.flat(2)
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const cell = Math.max(x1 - x0, y1 - y0) / SIZE
  const w = Math.max(1, Math.ceil((x1 - x0) / cell))
  const h = Math.max(1, Math.ceil((y1 - y0) / cell))
  const grid = Array.from({ length: h }, () => Array(w).fill(0))
  // How much of each cell is land, from a few samples across it.
  const cover = Array.from({ length: h }, (_, r) =>
    Array.from({ length: w }, (_, c) => {
      let hits = 0
      for (let i = 0; i < SAMPLES; i++)
        for (let j = 0; j < SAMPLES; j++) {
          const p = [x0 + (c + (i + 0.5) / SAMPLES) * cell, y0 + (r + (j + 0.5) / SAMPLES) * cell]
          if (polygons.some((rings) => inside(p, rings))) hits++
        }
      return hits / SAMPLES ** 2
    }),
  )
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) grid[r][c] = cover[r][c] >= COVER ? 1 : 0
  // A thin country (Chile) still gets one pixel in every row and column it crosses.
  for (let r = 0; r < h; r++) {
    if (grid[r].some(Boolean) || !cover[r].some((v) => v > 0)) continue
    grid[r][cover[r].indexOf(Math.max(...cover[r]))] = 1
  }
  for (let c = 0; c < w; c++) {
    const column = cover.map((row) => row[c])
    if (grid.some((row) => row[c]) || !column.some((v) => v > 0)) continue
    grid[column.indexOf(Math.max(...column))][c] = 1
  }
  const filled = grid.flat().filter(Boolean).length
  if (filled < MIN_CELLS) continue
  out[id] = { w, h, rows: grid.map((row) => row.join('')) }
}

writeFileSync(new URL('../src/data/pixel-outlines.json', import.meta.url), JSON.stringify(out) + '\n')
console.log(`wrote ${Object.keys(out).length} of ${rows.length} countries`)
