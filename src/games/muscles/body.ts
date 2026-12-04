import type { MapData } from '../../game/types'

/**
 * Front and back views of the body side by side, each in a 400-wide half of
 * an 800 × 960 frame, with the major surface muscles drawn on a silhouette.
 * Shapes are given as [dx, y] offsets from a figure's midline on the body's
 * right side and mirrored, so each muscle fills in on both sides.
 */
const W = 800
const H = 960
const FRONT = 200
const BACK = 600

type Pt = [number, number]
type Side = (pts: Pt[]) => Pt[]

const r1 = (n: number) => Math.round(n * 10) / 10
const fmt = (pts: Pt[]) => pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L')

const polygon = (pts: Pt[]) => `M${fmt(pts)} Z`

function ellipse([cx, cy]: Pt, rx: number, ry: number): string {
  return `M${r1(cx - rx)},${r1(cy)} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0 Z`
}

/** A band of width `w` from a to b, rounded at both ends. */
function band(a: Pt, b: Pt, w: number): string {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const [nx, ny] = [(-(b[1] - a[1]) / len) * (w / 2), ((b[0] - a[0]) / len) * (w / 2)]
  const h = w / 2
  return `M${r1(a[0] + nx)},${r1(a[1] + ny)} L${r1(b[0] + nx)},${r1(b[1] + ny)} A${h},${h} 0 0,1 ${r1(b[0] - nx)},${r1(b[1] - ny)} L${r1(a[0] - nx)},${r1(a[1] - ny)} A${h},${h} 0 0,1 ${r1(a[0] + nx)},${r1(a[1] + ny)} Z`
}

/** Both sides of a figure centred at `mid`. */
const sides = (mid: number): Side[] => [
  (pts) => pts.map(([dx, y]) => [mid - dx, y]),
  (pts) => pts.map(([dx, y]) => [mid + dx, y]),
]
const both = (mid: number, draw: (s: Side) => string) => sides(mid).map(draw).join('')
const p = (s: Side, dx: number, y: number): Pt => s([[dx, y]])[0]

function silhouette(mid: number): string {
  const torso = polygon([
    [mid - 80, 170],
    [mid + 80, 170],
    [mid + 82, 260],
    [mid + 62, 400],
    [mid + 74, 462],
    [mid - 74, 462],
    [mid - 62, 400],
    [mid - 82, 260],
  ])
  return (
    ellipse([mid, 75], 44, 55) +
    polygon([
      [mid - 20, 118],
      [mid + 20, 118],
      [mid + 22, 176],
      [mid - 22, 176],
    ]) +
    torso +
    both(
      mid,
      (s) =>
        band(p(s, 86, 192), p(s, 100, 350), 32) +
        band(p(s, 100, 350), p(s, 116, 500), 24) +
        ellipse(p(s, 119, 532), 13, 28) +
        band(p(s, 38, 450), p(s, 42, 670), 64) +
        band(p(s, 42, 670), p(s, 40, 880), 42) +
        ellipse(p(s, 44, 902), 18, 26),
    )
  )
}

/** Muscles seen from the front, then from the back. Later shapes sit on top of earlier ones. */
const front: [string, string][] = [
  ['sternocleidomastoid', both(FRONT, (s) => band(p(s, 20, 124), p(s, 6, 170), 8))],
  [
    'pectoralis-major',
    both(FRONT, (s) =>
      polygon(
        s([
          [4, 190],
          [60, 182],
          [78, 198],
          [74, 232],
          [56, 256],
          [28, 262],
          [4, 252],
        ]),
      ),
    ),
  ],
  [
    'deltoid',
    both(FRONT, (s) =>
      polygon(
        s([
          [64, 174],
          [86, 172],
          [100, 188],
          [104, 222],
          [96, 252],
          [84, 236],
          [74, 200],
        ]),
      ),
    ),
  ],
  [
    'serratus-anterior',
    both(FRONT, (s) =>
      polygon(
        s([
          [58, 266],
          [76, 244],
          [78, 292],
          [62, 300],
        ]),
      ),
    ),
  ],
  [
    'rectus-abdominis',
    both(FRONT, (s) =>
      polygon(
        s([
          [3, 268],
          [26, 268],
          [24, 418],
          [3, 424],
        ]),
      ),
    ),
  ],
  [
    'external-oblique',
    both(FRONT, (s) =>
      polygon(
        s([
          [30, 276],
          [56, 304],
          [74, 304],
          [62, 398],
          [30, 418],
        ]),
      ),
    ),
  ],
  ['biceps', both(FRONT, (s) => band(p(s, 92, 248), p(s, 100, 330), 20))],
  ['brachioradialis', both(FRONT, (s) => band(p(s, 102, 350), p(s, 112, 440), 13))],
  [
    'adductors',
    both(FRONT, (s) =>
      polygon(
        s([
          [4, 456],
          [22, 462],
          [26, 560],
          [16, 604],
          [6, 520],
        ]),
      ),
    ),
  ],
  [
    'quadriceps',
    both(FRONT, (s) =>
      polygon(
        s([
          [24, 462],
          [66, 454],
          [72, 520],
          [62, 640],
          [44, 664],
          [30, 642],
          [26, 560],
        ]),
      ),
    ),
  ],
  ['sartorius', both(FRONT, (s) => band(p(s, 64, 458), p(s, 22, 650), 9))],
  ['tibialis-anterior', both(FRONT, (s) => band(p(s, 50, 704), p(s, 40, 856), 11))],
]

const back: [string, string][] = [
  [
    'latissimus-dorsi',
    both(BACK, (s) =>
      polygon(
        s([
          [30, 248],
          [76, 212],
          [82, 252],
          [68, 330],
          [44, 398],
          [6, 404],
          [6, 330],
        ]),
      ),
    ),
  ],
  [
    'trapezius',
    both(BACK, (s) =>
      polygon(
        s([
          [0, 132],
          [18, 150],
          [80, 176],
          [62, 198],
          [28, 250],
          [0, 330],
        ]),
      ),
    ),
  ],
  [
    'deltoid',
    both(BACK, (s) =>
      polygon(
        s([
          [64, 180],
          [86, 172],
          [100, 188],
          [104, 222],
          [96, 252],
          [82, 230],
          [72, 200],
        ]),
      ),
    ),
  ],
  ['triceps', both(BACK, (s) => band(p(s, 90, 236), p(s, 98, 336), 22))],
  ['gluteus-maximus', both(BACK, (s) => ellipse(p(s, 34, 470), 34, 38))],
  [
    'hamstrings',
    both(BACK, (s) =>
      polygon(
        s([
          [10, 514],
          [64, 506],
          [66, 580],
          [56, 650],
          [40, 662],
          [20, 650],
          [12, 580],
        ]),
      ),
    ),
  ],
  [
    'soleus',
    both(BACK, (s) =>
      polygon(
        s([
          [24, 772],
          [58, 772],
          [52, 850],
          [44, 868],
          [34, 850],
        ]),
      ),
    ),
  ],
  ['gastrocnemius', both(BACK, (s) => ellipse(p(s, 40, 742), 22, 52))],
]

export const muscleShapes: MapData['shapes'] = [...front, ...back].map(([id, d]) => ({ id, d }))

export async function loadBody(): Promise<MapData> {
  return { width: W, height: H, shapes: muscleShapes, context: silhouette(FRONT) + silhouette(BACK) }
}
