import type { MapData } from '../../game/types'
import { band, blob, ellipse, r1, type Pt } from '../draw'

/**
 * The ten main kinds of cloud at the heights they form, in a 940 × 500 frame:
 * high clouds along the top, middle clouds below them, low clouds near the
 * ground, and the rain clouds and thunderhead spanning the layers.
 */
const W = 940
const H = 500
const GROUND = 462

/**
 * A heap of rounded puffs on a flat base, from x0 to x1: `rise` sets how much
 * taller the middle is than the ends, for a heaped cumulus or a flat layer.
 */
function puffy(x0: number, x1: number, base: number, height: number, bumps: number, rise = 1): string {
  const tops: Pt[] = []
  for (let i = 0; i <= bumps; i++) {
    const f = i / bumps
    const lift = 0.35 + 0.65 * (rise * Math.sin(Math.PI * f) + (1 - rise))
    tops.push([x1 - (x1 - x0) * f, base - height * lift * (i === 0 || i === bumps ? 0.5 : 1)])
  }
  let d = `M${r1(x0)},${r1(base)} L${r1(x1)},${r1(base)} L${r1(tops[0][0])},${r1(tops[0][1])}`
  for (let i = 1; i < tops.length; i++) {
    const [[ax, ay], [bx, by]] = [tops[i - 1], tops[i]]
    const r = Math.hypot(bx - ax, by - ay) * 0.58
    d += ` A${r1(r)},${r1(r)} 0 0,0 ${r1(bx)},${r1(by)}`
  }
  return `${d} Z`
}

/** A wispy strand with a hooked tail, for cirrus. */
function strand([x, y]: Pt, length: number): string {
  return band(
    [
      [x, y],
      [x + length * 0.35, y - 6],
      [x + length * 0.7, y - 4],
      [x + length, y + 8],
      [x + length + 6, y + 18],
    ],
    3.5,
  )
}

export const cloudShapes: Record<string, string> = {
  cirrus: (
    [
      [36, 64],
      [70, 88],
      [44, 112],
      [120, 70],
      [130, 104],
    ] as Pt[]
  )
    .map((p, i) => strand(p, 70 + (i % 3) * 18))
    .join(''),
  cirrocumulus: Array.from({ length: 21 }, (_, i) =>
    ellipse([270 + (i % 7) * 26 + (Math.floor(i / 7) % 2) * 13, 70 + Math.floor(i / 7) * 16], 7, 5),
  ).join(''),
  cirrostratus:
    band(
      [
        [470, 88],
        [570, 80],
        [680, 86],
      ],
      12,
    ) +
    band(
      [
        [500, 108],
        [600, 102],
        [670, 106],
      ],
      7,
    ),
  altocumulus: Array.from({ length: 8 }, (_, i) => {
    const x = 34 + (i % 4) * 54 + (Math.floor(i / 4) % 2) * 26
    const y = 208 + Math.floor(i / 4) * 34
    return puffy(x, x + 40, y, 18, 3)
  }).join(''),
  altostratus: blob([
    [290, 206],
    [400, 196],
    [520, 202],
    [528, 222],
    [510, 236],
    [400, 240],
    [296, 234],
    [282, 220],
  ]),
  nimbostratus: blob([
    [548, 214],
    [640, 198],
    [720, 210],
    [728, 250],
    [716, 318],
    [690, 332],
    [660, 322],
    [630, 334],
    [600, 324],
    [570, 332],
    [548, 312],
    [540, 260],
  ]),
  stratocumulus: puffy(30, 260, 362, 36, 8, 0.1),
  cumulus: puffy(282, 404, 408, 92, 5),
  stratus: blob([
    [418, 408],
    [480, 402],
    [530, 406],
    [532, 420],
    [480, 426],
    [420, 422],
  ]),
  cumulonimbus: blob([
    [746, 404],
    [736, 330],
    [748, 250],
    [752, 170],
    [742, 120],
    [700, 92],
    [704, 74],
    [770, 62],
    [840, 62],
    [896, 76],
    [894, 94],
    [866, 120],
    [860, 170],
    [866, 250],
    [884, 330],
    [878, 404],
  ]),
}

/** Rain falling from the rain clouds. */
const rain = [
  ...[560, 590, 620, 650, 680, 706].map((x) => `M${x},340 l-10,${GROUND - 348}`),
  ...[768, 796, 824, 852].map((x) => `M${x},412 l-8,${GROUND - 418}`),
]

export async function loadSky(): Promise<MapData> {
  return {
    width: W,
    height: H,
    shapes: Object.entries(cloudShapes).map(([id, d]) => ({ id, d })),
    context: `M0,${GROUND} H${W} V${H} H0 Z`,
    lines: rain.join(' '),
  }
}
