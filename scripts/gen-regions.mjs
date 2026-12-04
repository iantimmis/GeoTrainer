// Builds src/data/regions-<country>.json from Natural Earth's 1:10m admin-1 states and provinces.
// Download ne_10m_admin_1_states_provinces.geojson from
// https://github.com/nvkelso/natural-earth-vector/tree/master/geojson, then run:
//   node scripts/gen-regions.mjs path/to/ne_10m_admin_1_states_provinces.geojson
import { readFileSync, writeFileSync } from 'node:fs'

const COUNTRIES = [
  { a3: 'CAN', out: 'regions-ca.json', tolerance: 0.04, minArea: 0.08 },
  {
    a3: 'MEX',
    out: 'regions-mx.json',
    tolerance: 0.012,
    minArea: 0.004,
    merge: { 'Distrito Federal': 'Mexico City' },
  },
  {
    a3: 'AUS',
    out: 'regions-au.json',
    tolerance: 0.02,
    minArea: 0.01,
    // Small outlying territories fold into the state that runs them, or drop.
    merge: { 'Lord Howe Island': 'New South Wales', 'Macquarie Island': 'Tasmania' },
    drop: ['Jervis Bay Territory'],
  },
]

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Douglas–Peucker on one closed ring, in degrees, split at the point farthest from the start. */
function simplify(closed, tolerance) {
  const ring = closed.slice(0, -1)
  if (ring.length < 4) return closed
  let mid = 0
  for (let i = 1; i < ring.length; i++)
    if (
      Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]) >
      Math.hypot(ring[mid][0] - ring[0][0], ring[mid][1] - ring[0][1])
    )
      mid = i
  const keep = new Uint8Array(ring.length)
  keep[0] = keep[mid] = keep[ring.length - 1] = 1
  const stack = [
    [0, mid],
    [mid, ring.length - 1],
  ]
  while (stack.length) {
    const [a, b] = stack.pop()
    const [ax, ay] = ring[a]
    const [bx, by] = ring[b]
    const len = Math.hypot(bx - ax, by - ay) || 1e-12
    let far = -1
    let farD = tolerance
    for (let i = a + 1; i < b; i++) {
      const [px, py] = ring[i]
      const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len
      if (d > farD) {
        far = i
        farD = d
      }
    }
    if (far >= 0) {
      keep[far] = 1
      stack.push([a, far], [far, b])
    }
  }
  const out = ring.filter((_, i) => keep[i])
  return [...out, out[0]]
}

/**
 * Adds points along long edges. d3 draws an edge as a great-circle arc, so a
 * long straight border along a parallel (like 60°N) would bow away from its
 * neighbour's side without them.
 */
function densify(ring, step = 0.5) {
  const out = [ring[0]]
  for (let i = 1; i < ring.length; i++) {
    const [[ax, ay], [bx, by]] = [ring[i - 1], ring[i]]
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / step)
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n])
  }
  return out
}

const area = (ring) =>
  Math.abs(
    ring.reduce((s, [x, y], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * y, 0),
  ) / 2
const round = (ring) => ring.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100])

function polygons(geometry) {
  return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
}

const [input] = process.argv.slice(2)
const all = JSON.parse(readFileSync(input, 'utf8')).features

for (const { a3, out, tolerance, minArea, merge = {}, drop = [] } of COUNTRIES) {
  const byName = new Map()
  for (const f of all) {
    const p = f.properties
    if (p.adm0_a3 !== a3 || !p.name || drop.includes(p.name)) continue
    const name = merge[p.name] ?? p.name
    byName.set(name, [...(byName.get(name) ?? []), ...polygons(f.geometry)])
  }
  const features = [...byName].map(([name, polys]) => {
    const biggest = Math.max(...polys.map((p) => area(p[0])))
    const kept = polys
      .filter((p) => area(p[0]) >= minArea || area(p[0]) === biggest)
      .map((p) => p.map((ring) => round(densify(simplify(ring, tolerance)))).filter((ring) => ring.length >= 4))
      .filter((p) => p.length > 0 && p[0].length >= 4)
    return {
      type: 'Feature',
      id: slug(name),
      properties: { name },
      geometry: { type: 'MultiPolygon', coordinates: kept },
    }
  })
  writeFileSync(`src/data/${out}`, JSON.stringify({ type: 'FeatureCollection', features }))
  console.log(out, features.length, 'regions')
}
