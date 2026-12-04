import type { MapData } from '../../game/types'

/**
 * A stylised front view of the human skeleton, drawn from simple shapes in a
 * 400 × 990 frame. Paired bones are drawn on both sides as one place, so
 * naming "femur" fills in both thighs.
 */
const W = 400
const H = 990
const MID = W / 2

type Pt = [number, number]

const r1 = (n: number) => Math.round(n * 10) / 10
const fmt = (pts: Pt[]) => pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L')

/** Mirror a shape drawn on the body's right (the viewer's left) onto the other side. */
const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [W - x, y])
/** Points given as offsets from the midline: [dx, y] → the viewer's left side. */
const side = (pts: Pt[]): Pt[] => pts.map(([dx, y]) => [MID - dx, y])

function polygon(pts: Pt[]): string {
  return `M${fmt(pts)} Z`
}

function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${r1(cx - rx)},${r1(cy)} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0 Z`
}

/** A band of width `w` along a polyline, rounded at both ends: ribs, long bones, fingers. */
function band(pts: Pt[], w: number): string {
  const h = w / 2
  const normal = (i: number): Pt => {
    const [ax, ay] = pts[Math.max(0, i - 1)]
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)]
    const len = Math.hypot(bx - ax, by - ay) || 1
    return [-(by - ay) / len, (bx - ax) / len]
  }
  const left = pts.map(([x, y], i) => [x + normal(i)[0] * h, y + normal(i)[1] * h] as Pt)
  const right = pts.map(([x, y], i) => [x - normal(i)[0] * h, y - normal(i)[1] * h] as Pt).reverse()
  const [ex, ey] = right[0]
  const [sx, sy] = left[0]
  return `M${fmt(left)} A${h},${h} 0 0,1 ${r1(ex)},${r1(ey)} L${fmt(right)} A${h},${h} 0 0,1 ${r1(sx)},${r1(sy)} Z`
}

/** A long bone with a knob at each end, between two points. */
function longBone(a: Pt, b: Pt, w: number, knob = w * 0.75): string {
  return band([a, b], w) + ellipse(a[0], a[1], knob, knob) + ellipse(b[0], b[1], knob, knob)
}

/** Both sides of a bone drawn from midline offsets. */
function pair(draw: (s: (pts: Pt[]) => Pt[]) => string): string {
  return draw(side) + draw((pts) => mirror(side(pts)))
}

const pt = (s: (pts: Pt[]) => Pt[], dx: number, y: number): Pt => s([[dx, y]])[0]

const RIB_REACH = [0.7, 0.82, 0.9, 0.96, 1, 1, 1, 0.97, 0.92, 0.85]

export const bones: Record<string, string> = {
  scapula: pair((s) =>
    polygon(
      s([
        [64, 210],
        [94, 212],
        [88, 252],
        [74, 298],
        [64, 252],
      ]),
    ),
  ),
  cranium: ellipse(MID, 72, 50, 58),
  mandible: polygon([
    [161, 108],
    [167, 136],
    [184, 154],
    [200, 158],
    [216, 154],
    [233, 136],
    [239, 108],
    [229, 110],
    [224, 131],
    [212, 145],
    [200, 148],
    [188, 145],
    [176, 131],
    [171, 110],
  ]),
  vertebrae:
    [0, 1, 2, 3]
      .map((i) =>
        polygon([
          [193, 162 + i * 11],
          [207, 162 + i * 11],
          [207, 171 + i * 11],
          [193, 171 + i * 11],
        ]),
      )
      .join('') +
    [0, 1, 2, 3, 4]
      .map((i) =>
        polygon([
          [190, 344 + i * 13],
          [210, 344 + i * 13],
          [210, 355 + i * 13],
          [190, 355 + i * 13],
        ]),
      )
      .join(''),
  clavicle: pair((s) =>
    band(
      s([
        [12, 206],
        [44, 202],
        [76, 196],
      ]),
      7,
    ),
  ),
  ribs: RIB_REACH.map((k, i) => {
    const y = 226 + i * 11
    return pair((s) =>
      band(
        s([
          [11, y],
          [38 * k, y - 4],
          [60 * k, y + 4],
          [70 * k, y + 18],
        ]),
        5,
      ),
    )
  }).join(''),
  sternum: polygon([
    [192, 214],
    [208, 214],
    [206, 322],
    [200, 334],
    [194, 322],
  ]),
  sacrum: polygon([
    [186, 413],
    [214, 413],
    [208, 445],
    [200, 462],
    [192, 445],
  ]),
  coccyx: polygon([
    [193, 465],
    [207, 465],
    [200, 488],
  ]),
  pelvis: pair((s) =>
    polygon(
      s([
        [15, 418],
        [30, 398],
        [62, 402],
        [74, 428],
        [62, 458],
        [42, 474],
        [22, 482],
        [8, 482],
        [8, 470],
        [18, 462],
      ]),
    ),
  ),
  humerus: pair((s) => longBone(pt(s, 80, 216), pt(s, 92, 364), 11, 10)),
  radius: pair((s) => longBone(pt(s, 99, 374), pt(s, 119, 500), 6, 5)),
  ulna: pair((s) => longBone(pt(s, 84, 374), pt(s, 101, 504), 6, 5)),
  carpals: pair((s) =>
    [
      [100, 516],
      [112, 514],
      [124, 518],
      [104, 527],
      [116, 527],
      [127, 529],
    ]
      .map(([dx, y]) => ellipse(...pt(s, dx, y), 5, 5))
      .join(''),
  ),
  metacarpals: pair(
    (s) =>
      [
        [-4, 0],
        [6, 2],
        [16, 4],
        [26, 6],
      ]
        .map(([o, d]) =>
          band(
            s([
              [103 + o, 537],
              [101 + o * 1.25, 575 + d],
            ]),
            4.5,
          ),
        )
        .join('') +
      band(
        s([
          [129, 533],
          [140, 562],
        ]),
        4.5,
      ),
  ),
  phalanges:
    pair(
      (s) =>
        [
          [-4, 0],
          [6, 2],
          [16, 4],
          [26, 6],
        ]
          .map(([o, d]) =>
            band(
              s([
                [101 + o * 1.25, 582 + d],
                [100 + o * 1.4, 622 + d - o * 0.4],
              ]),
              4,
            ),
          )
          .join('') +
        band(
          s([
            [142, 568],
            [149, 592],
          ]),
          4,
        ),
    ) +
    pair((s) =>
      [0, 1, 2, 3, 4]
        .map((i) =>
          band(
            s([
              [26 + i * 8, 944],
              [24 + i * 9.5, 962 - i * 2],
            ]),
            4,
          ),
        )
        .join(''),
    ),
  femur: pair(
    (s) =>
      band(
        s([
          [24, 458],
          [44, 478],
          [44, 560],
          [40, 652],
        ]),
        17,
      ) + ellipse(...pt(s, 24, 458), 10, 10),
  ),
  patella: pair((s) => ellipse(...pt(s, 40, 672), 9, 11)),
  tibia: pair((s) => longBone(pt(s, 36, 690), pt(s, 32, 864), 13, 10)),
  fibula: pair((s) => longBone(pt(s, 54, 694), pt(s, 50, 860), 5, 5)),
  tarsals: pair((s) =>
    [
      [30, 882],
      [42, 880],
      [54, 884],
      [34, 895],
      [48, 896],
    ]
      .map(([dx, y]) => ellipse(...pt(s, dx, y), 6, 6))
      .join(''),
  ),
  metatarsals: pair((s) =>
    [0, 1, 2, 3, 4]
      .map((i) =>
        band(
          s([
            [28 + i * 7, 905],
            [26 + i * 9, 937 - i * 2],
          ]),
          5,
        ),
      )
      .join(''),
  ),
}

export async function loadSkeleton(): Promise<MapData> {
  return {
    width: W,
    height: H,
    shapes: Object.entries(bones).map(([id, d]) => ({ id, d })),
  }
}
