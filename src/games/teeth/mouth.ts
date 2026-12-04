import type { MapData } from '../../game/types'
import { band, ellipse, type Pt } from '../draw'

/**
 * Both dental arches in a 600 × 680 frame, as on a dentist's chart: the upper
 * arch above with its front teeth at the top, the lower arch below with its
 * front teeth at the bottom. Each kind of tooth is one place with four
 * shapes, one in each quarter of the mouth.
 */
const W = 600
const H = 680
const MID = W / 2
const RX = 150
const RY = 210
const UPPER_Y = 280
const LOWER_Y = 400
/** Space between neighbouring teeth along the arch. */
const GAP = 4

/** Each kind of tooth, front to back, with its half-length along the arch and half-width across it. */
export const toothKinds: { id: string; along: number; across: number }[] = [
  { id: 'central-incisor', along: 15, across: 8 },
  { id: 'lateral-incisor', along: 12, across: 8 },
  { id: 'canine', along: 12, across: 12 },
  { id: 'first-premolar', along: 13, across: 15 },
  { id: 'second-premolar', along: 13, across: 15 },
  { id: 'first-molar', along: 19, across: 19 },
  { id: 'second-molar', along: 18, across: 18 },
  { id: 'third-molar', along: 16, across: 17 },
]

/** A point on an arch at `deg` from the front, on the body's right (-1) or left (1), and the arch's direction there. */
function onArch(deg: number, side: 1 | -1, upper: boolean): { p: Pt; tilt: number } {
  const t = (deg * Math.PI) / 180
  // The front of the upper arch is at the top, of the lower arch at the bottom.
  const v = upper ? -1 : 1
  const p: Pt = [MID + side * RX * Math.sin(t), (upper ? UPPER_Y : LOWER_Y) + v * RY * Math.cos(t)]
  const tilt = (Math.atan2(-v * RY * Math.sin(t), side * RX * Math.cos(t)) * 180) / Math.PI
  return { p, tilt }
}

const quarters: [1 | -1, boolean][] = [
  [-1, true],
  [1, true],
  [-1, false],
  [1, false],
]

/** The arch angle at which each tooth's middle sits, packing them along the curve from the front. */
function placements(): number[] {
  const out: number[] = []
  let deg = 0
  let prev = onArch(0, 1, true).p
  let walked = 0
  let target = GAP / 2 + toothKinds[0].along
  for (let i = 0; i < toothKinds.length; deg += 0.1) {
    const p = onArch(deg, 1, true).p
    walked += Math.hypot(p[0] - prev[0], p[1] - prev[1])
    prev = p
    if (walked >= target) {
      out.push(deg)
      target += toothKinds[i].along + GAP + (toothKinds[i + 1]?.along ?? 0)
      i++
    }
  }
  return out
}

const angles = placements()

export const teeth: Record<string, string> = Object.fromEntries(
  toothKinds.map(({ id, along, across }, i) => [
    id,
    quarters
      .map(([side, upper]) => {
        const { p, tilt } = onArch(angles[i], side, upper)
        return ellipse(p, along, across, tilt)
      })
      .join(''),
  ]),
)

/** The gums each arch of teeth sits in. */
const gums = [true, false]
  .map((upper) => {
    const pts: Pt[] = []
    const end = Math.ceil(angles[angles.length - 1] + 6)
    for (let d = -end; d <= end; d += 3) pts.push(onArch(Math.abs(d), d < 0 ? -1 : 1, upper).p)
    return band(pts, 50)
  })
  .join('')

export async function loadMouth(): Promise<MapData> {
  return {
    width: W,
    height: H,
    shapes: Object.entries(teeth).map(([id, d]) => ({ id, d })),
    context: gums,
  }
}
