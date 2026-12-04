// Builds src/data/regions-<country>.json from Natural Earth's 1:10m admin-1 states and provinces.
// Download ne_10m_admin_1_states_provinces.geojson from
// https://github.com/nvkelso/natural-earth-vector/tree/master/geojson, then run:
//   node scripts/gen-regions.mjs path/to/ne_10m_admin_1_states_provinces.geojson
import { readFileSync, writeFileSync } from 'node:fs'

/** Natural Earth's UK local authorities, gathered into counties: { county: [authorities] }. */
const UK_COUNTIES = {
  // England's ceremonial counties, with the City of London inside Greater London.
  Bedfordshire: ['Bedford', 'Central Bedfordshire', 'Luton'],
  Berkshire: [
    'Bracknell Forest',
    'Reading',
    'Slough',
    'West Berkshire',
    'Royal Borough of Windsor and Maidenhead',
    'Wokingham',
  ],
  Buckinghamshire: ['Buckinghamshire', 'Milton Keynes'],
  Cambridgeshire: ['Cambridgeshire', 'Peterborough'],
  Cheshire: ['Cheshire East', 'Cheshire West and Chester', 'Halton', 'Warrington'],
  Cornwall: ['Cornwall', 'Isles of Scilly'],
  Derbyshire: ['Derbyshire', 'Derby'],
  Devon: ['Devon', 'Plymouth', 'Torbay'],
  Dorset: ['Dorset', 'Bournemouth', 'Poole'],
  Durham: ['Durham', 'Darlington', 'Hartlepool', 'Stockton-on-Tees'],
  'East Riding of Yorkshire': ['East Riding of Yorkshire', 'Kingston upon Hull'],
  'East Sussex': ['East Sussex', 'Brighton and Hove'],
  Essex: ['Essex', 'Southend-on-Sea', 'Thurrock'],
  Gloucestershire: ['Gloucestershire', 'South Gloucestershire'],
  'Greater London': [
    'City',
    'Barking and Dagenham',
    'Barnet',
    'Bexley',
    'Brent',
    'Bromley',
    'Camden',
    'Croydon',
    'Ealing',
    'Enfield',
    'Greenwich',
    'Hackney',
    'Hammersmith and Fulham',
    'Haringey',
    'Harrow',
    'Havering',
    'Hillingdon',
    'Hounslow',
    'Islington',
    'Kensington and Chelsea',
    'Kingston upon Thames',
    'Lambeth',
    'Lewisham',
    'Merton',
    'Newham',
    'Redbridge',
    'Richmond upon Thames',
    'Southwark',
    'Sutton',
    'Tower Hamlets',
    'Waltham Forest',
    'Wandsworth',
    'Westminster',
  ],
  'Greater Manchester': [
    'Bolton',
    'Bury',
    'Manchester',
    'Oldham',
    'Rochdale',
    'Salford',
    'Stockport',
    'Tameside',
    'Trafford',
    'Wigan',
  ],
  Hampshire: ['Hampshire', 'Portsmouth', 'Southampton'],
  Kent: ['Kent', 'Medway'],
  Lancashire: ['Lancashire', 'Blackburn with Darwen', 'Blackpool'],
  Leicestershire: ['Leicestershire', 'Leicester'],
  Lincolnshire: ['Lincolnshire', 'North Lincolnshire', 'North East Lincolnshire'],
  Merseyside: ['Merseyside', 'Knowsley', 'Liverpool', 'Sefton'],
  'North Yorkshire': ['North Yorkshire', 'York', 'Middlesbrough', 'Redcar and Cleveland'],
  Nottinghamshire: ['Nottinghamshire', 'Nottingham'],
  Shropshire: ['Shropshire', 'Telford and Wrekin'],
  Somerset: ['Somerset', 'Bath and North East Somerset', 'North Somerset'],
  'South Yorkshire': ['Barnsley', 'Doncaster', 'Rotherham', 'Sheffield'],
  Staffordshire: ['Staffordshire', 'Stoke-on-Trent'],
  'Tyne and Wear': ['Gateshead', 'Newcastle upon Tyne', 'North Tyneside', 'South Tyneside', 'Sunderland'],
  'West Midlands': ['Birmingham', 'Coventry', 'Dudley', 'Sandwell', 'Solihull', 'Walsall', 'Wolverhampton'],
  'West Yorkshire': ['Bradford', 'Calderdale', 'Kirklees', 'Leeds', 'Wakefield'],
  Wiltshire: ['Wiltshire', 'Swindon'],
  // Wales's preserved counties.
  Clwyd: ['Conwy', 'Denbighshire', 'Flintshire', 'Wrexham'],
  Dyfed: ['Carmarthenshire', 'Ceredigion', 'Pembrokeshire'],
  Gwent: ['Blaenau Gwent', 'Caerphilly', 'Monmouthshire', 'Newport', 'Torfaen'],
  Gwynedd: ['Gwynedd', 'Anglesey'],
  'Mid Glamorgan': ['Bridgend', 'Merthyr Tydfil', 'Rhondda, Cynon, Taff'],
  'South Glamorgan': ['Cardiff', 'Vale of Glamorgan'],
  'West Glamorgan': ['Neath Port Talbot', 'Swansea'],
  // Northern Ireland's six counties, each old district in the county it mostly sits in.
  Antrim: [
    'Antrim',
    'Ballymena',
    'Ballymoney',
    'Belfast',
    'Carrickfergus',
    'Larne',
    'Lisburn',
    'Moyle',
    'Newtownabbey',
  ],
  Armagh: ['Armagh', 'Craigavon'],
  Down: ['Ards', 'Banbridge', 'Castlereagh', 'Down', 'Newry and Mourne', 'North Down'],
  Fermanagh: ['Fermanagh'],
  Londonderry: ['Coleraine', 'Derry', 'Limavady', 'Magherafelt'],
  Tyrone: ['Dungannon', 'Mid Ulster', 'Omagh', 'Strabane'],
  // Scotland's council areas keep their own shapes; these only fix spellings.
  'North Ayrshire': ['North Ayshire'],
  'Perth and Kinross': ['Perthshire and Kinross'],
  'Na h-Eileanan Siar': ['Eilean Siar'],
  'City of Edinburgh': ['Edinburgh'],
  'Glasgow City': ['Glasgow'],
  'Aberdeen City': ['Aberdeen'],
  'Dundee City': ['Dundee'],
}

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
  {
    a3: 'GBR',
    out: 'regions-gb.json',
    tolerance: 0.006,
    minArea: 0.0015,
    merge: Object.fromEntries(Object.entries(UK_COUNTIES).flatMap(([county, parts]) => parts.map((p) => [p, county]))),
    dissolve: true,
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

const signed = (ring) =>
  ring.reduce((s, [x, y], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * y, 0) / 2

/**
 * Joins polygons into one shape by dropping the borders they share. Natural
 * Earth's neighbours share exact vertices, so a shared edge shows up once in
 * each direction and both copies cancel; the edges left over are chained back
 * into rings. A ring wound the other way is a hole, kept in the shape around it.
 */
function dissolve(polys) {
  const key = ([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`
  const edges = new Map()
  for (const poly of polys)
    for (const ring of poly)
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = [key(ring[i - 1]), key(ring[i])]
        if (a === b) continue
        if (edges.has(`${b}|${a}`)) edges.delete(`${b}|${a}`)
        else edges.set(`${a}|${b}`, ring[i - 1])
      }
  const from = new Map()
  for (const k of edges.keys()) {
    const [a, b] = k.split('|')
    from.set(a, [...(from.get(a) ?? []), b])
  }
  const point = new Map([...edges].map(([k, p]) => [k.split('|')[0], p]))
  const rings = []
  for (const start of from.keys()) {
    while (from.get(start)?.length) {
      const ring = []
      let at = start
      do {
        ring.push(point.get(at))
        at = from.get(at).pop()
      } while (at !== start && from.get(at)?.length)
      ring.push(ring[0])
      if (ring.length >= 4) rings.push(ring)
    }
  }
  // Outer rings come out the way Natural Earth winds them; holes the other way.
  const outers = rings.filter((r) => signed(r) < 0).map((r) => [r])
  for (const hole of rings.filter((r) => signed(r) > 0)) {
    const [x, y] = hole[0]
    const around = outers.find(([o]) => inside(o, x, y))
    if (around) around.push(hole)
  }
  return outers
}

/** Whether a point is inside a ring, by counting crossings. */
function inside(ring, x, y) {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[xi, yi], [xj, yj]] = [ring[i], ring[j]]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

function polygons(geometry) {
  return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
}

const [input] = process.argv.slice(2)
const all = JSON.parse(readFileSync(input, 'utf8')).features

for (const { a3, out, tolerance, minArea, merge = {}, drop = [], dissolve: join = false } of COUNTRIES) {
  const byName = new Map()
  for (const f of all) {
    const p = f.properties
    if (p.adm0_a3 !== a3 || !p.name || drop.includes(p.name)) continue
    const name = merge[p.name] ?? p.name
    byName.set(name, [...(byName.get(name) ?? []), ...polygons(f.geometry)])
  }
  const features = [...byName].map(([name, parts]) => {
    const polys = join ? dissolve(parts) : parts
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
