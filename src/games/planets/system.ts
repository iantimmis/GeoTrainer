import type { MapData, Place } from '../../game/types'

/**
 * A diagram of the solar system, not to scale: the Sun at the left edge, the
 * planets in order along a line, and each planet's major moons in a column
 * below it, nearest moon first.
 */
const W = 880
const H = 400
const PLANET_Y = 150
const MOON_GAP = 26
/** Small moons are drawn at least this big so they can be clicked. */
const MIN_MOON = 4

interface Body {
  name: string
  aliases?: string[]
  x: number
  r: number
  moons?: [string, number, string[]?][]
}

const SUN = { cx: -250, r: 320 }

const planets: Body[] = [
  { name: 'Mercury', x: 112, r: 6 },
  { name: 'Venus', x: 150, r: 11 },
  { name: 'Earth', x: 195, r: 12, moons: [['Moon', 5, ['The Moon', 'Luna']]] },
  {
    name: 'Mars',
    x: 240,
    r: 8,
    moons: [
      ['Phobos', 2.5],
      ['Deimos', 2.5],
    ],
  },
  {
    name: 'Jupiter',
    x: 330,
    r: 46,
    moons: [
      ['Io', 5],
      ['Europa', 4.5],
      ['Ganymede', 6.5],
      ['Callisto', 6],
    ],
  },
  {
    name: 'Saturn',
    x: 480,
    r: 36,
    moons: [
      ['Mimas', 3.5],
      ['Enceladus', 3.5],
      ['Tethys', 4],
      ['Dione', 4],
      ['Rhea', 4.5],
      ['Titan', 6.5],
      ['Iapetus', 4.5],
    ],
  },
  {
    name: 'Uranus',
    x: 620,
    r: 24,
    moons: [
      ['Miranda', 3.5],
      ['Ariel', 4],
      ['Umbriel', 4],
      ['Titania', 4.5],
      ['Oberon', 4.5],
    ],
  },
  { name: 'Neptune', x: 730, r: 23, moons: [['Triton', 5]] },
  { name: 'Pluto', aliases: ['Pluto (dwarf planet)'], x: 820, r: 4, moons: [['Charon', 3.5]] },
]

const id = (name: string) => name.toLowerCase()
const r1 = (n: number) => Math.round(n * 10) / 10

/** A circle as a path; `reverse` winds it the other way, to cut a hole. */
function circle(cx: number, cy: number, rx: number, ry = rx, reverse = false): string {
  const s = reverse ? 0 : 1
  return `M${r1(cx - rx)},${r1(cy)} a${rx},${ry} 0 1,${s} ${2 * rx},0 a${rx},${ry} 0 1,${s} ${-2 * rx},0 Z`
}

function saturnRing(cx: number, cy: number): string {
  return circle(cx, cy, 64, 15) + circle(cx, cy, 46, 10, true)
}

export const bodyPlaces: Place[] = [
  { id: 'sun', name: 'Sun', aliases: ['The Sun', 'Sol'] },
  ...planets.flatMap((p) => [
    { id: id(p.name), name: p.name, aliases: p.aliases },
    ...(p.moons ?? []).map(([name, , aliases]) => ({ id: id(name), name, aliases, hint: p.name })),
  ]),
]

export function drawSystem(): MapData {
  const shapes: MapData['shapes'] = [{ id: 'sun', d: circle(SUN.cx, PLANET_Y, SUN.r) }]
  let context = ''
  for (const p of planets) {
    const d = circle(p.x, PLANET_Y, p.r) + (p.name === 'Saturn' ? saturnRing(p.x, PLANET_Y) : '')
    shapes.push({ id: id(p.name), d })
    const moons = p.moons ?? []
    if (moons.length === 0) continue
    const top = PLANET_Y + Math.max(p.r, p.name === 'Saturn' ? 15 : 0) + 22
    // A thin stem joins the planet to its column of moons.
    const bottom = top + (moons.length - 1) * MOON_GAP
    context += `M${p.x - 0.6},${PLANET_Y + p.r} H${p.x + 0.6} V${bottom} H${p.x - 0.6} Z`
    moons.forEach(([name, r], i) =>
      shapes.push({ id: id(name), d: circle(p.x, top + i * MOON_GAP, Math.max(r, MIN_MOON)) }),
    )
  }
  return { width: W, height: H, shapes, context }
}
