import type { MapData } from '../../game/types'
import { band, blob, ellipse, polygon, type Pt } from '../draw'

/**
 * The brain from the side and cut down the middle, both facing left, in a
 * 900 × 420 frame. The side view shows the four lobes over the cerebellum and
 * brainstem; the middle view shows the parts deep inside. Places seen in both
 * views (cerebellum, pons, medulla, spinal cord) fill in both.
 */
const W = 900
const H = 420
const SIDE = 0
const MIDDLE = 450

const CY = 170
const A = 185
const B_TOP = 118
const B_BOTTOM = 88
const CX = 220

/** A point on the cerebrum's outline at angle `deg` (0 is the back, 90 the top, 180 the front). */
export function rim(deg: number, dx = SIDE): Pt {
  const t = (deg * Math.PI) / 180
  const s = Math.sin(t)
  return [dx + CX + A * Math.cos(t) * (1 - 0.06 * s), CY - (s > 0 ? B_TOP : B_BOTTOM) * s]
}

/** Outline points from one angle to another, going round counter-clockwise. */
export function arc(from: number, to: number, dx = SIDE): Pt[] {
  const end = to < from ? to + 360 : to
  const pts: Pt[] = []
  for (let d = from; d <= end; d += 4) pts.push(rim(d, dx))
  pts.push(rim(end, dx))
  return pts
}

const at = (dx: number, [x, y]: Pt): Pt => [dx + x, y]

// Where the lobes meet, in the side view.
export const M: Pt = [205, 178]
export const J: Pt = [276, 166]
export const Q: Pt = [330, 178]

const lobes: Record<string, string> = {
  'frontal-lobe': polygon([...arc(80, 200), M]),
  'parietal-lobe': polygon([...arc(35, 80), M, J, Q]),
  'temporal-lobe': polygon([...arc(200, 320), Q, J, M]),
  'occipital-lobe': polygon([...arc(320, 35), Q]),
}

export function hindbrain(dx: number, pons: Pt): Record<string, string> {
  return {
    'spinal-cord': band([at(dx, [276, 326]), at(dx, [286, 410])], 16),
    'medulla-oblongata': band([at(dx, [262, 282]), at(dx, [276, 328])], 22),
    pons: ellipse(at(dx, pons), 24, 21),
    cerebellum: blob(
      (
        [
          [282, 246],
          [330, 228],
          [380, 236],
          [398, 262],
          [380, 292],
          [330, 302],
          [292, 286],
        ] as Pt[]
      ).map((p) => at(dx, p)),
    ),
  }
}

const side = hindbrain(SIDE, [254, 262])
const middle = hindbrain(MIDDLE, [258, 258])

const deep: Record<string, string> = {
  'corpus-callosum': band(
    (
      [
        [168, 192],
        [162, 168],
        [184, 144],
        [240, 130],
        [296, 140],
        [326, 162],
        [320, 180],
      ] as Pt[]
    ).map((p) => at(MIDDLE, p)),
    12,
  ),
  thalamus: ellipse(at(MIDDLE, [250, 182]), 26, 17),
  hypothalamus: ellipse(at(MIDDLE, [218, 206]), 15, 10),
  'pituitary-gland': band([at(MIDDLE, [216, 214]), at(MIDDLE, [212, 226])], 4) + ellipse(at(MIDDLE, [210, 232]), 9, 8),
  'pineal-gland': ellipse(at(MIDDLE, [286, 194]), 7, 6),
  midbrain: ellipse(at(MIDDLE, [262, 224]), 17, 14),
}

/** Draw order: what sits behind first, so the cerebrum overlaps the brainstem in the side view. */
export const brainParts: Record<string, string[]> = {}
const add = (parts: Record<string, string>) => {
  for (const [id, d] of Object.entries(parts)) (brainParts[id] ??= []).push(d)
}
add(side)
add(lobes)
add(middle)
add(deep)

/** Folds of the cerebellum, drawn over it in both views. */
const folia = [SIDE, MIDDLE]
  .map((dx) =>
    [244, 260, 276]
      .map((y, i) => `M${dx + 296 + i * 4},${y + 4} Q${dx + 340},${y - 8} ${dx + 388 - i * 6},${y + 6}`)
      .join(' '),
  )
  .join(' ')

/** Folds of the cortex: a few sulci in each lobe of the side view, and the cingulate fold above the corpus callosum. */
const sulci = [
  'M70,150 Q100,120 140,112',
  'M80,178 Q120,160 170,150',
  'M110,90 Q140,96 165,80',
  'M236,70 Q246,110 238,150',
  'M262,82 Q290,100 300,140',
  'M110,214 Q160,206 220,206',
  'M150,236 Q200,232 262,224',
  'M344,140 Q370,150 384,176',
  'M340,196 Q366,196 386,186',
  `M${MIDDLE + 150},196 Q${MIDDLE + 150},140 ${MIDDLE + 210},116 Q${MIDDLE + 280},104 ${MIDDLE + 336},140`,
].join(' ')

export async function loadBrain(): Promise<MapData> {
  const shapes: MapData['shapes'] = []
  for (const parts of [side, lobes, middle, deep]) for (const [id, d] of Object.entries(parts)) shapes.push({ id, d })
  return {
    width: W,
    height: H,
    shapes,
    // The cut-open cerebrum behind the deep parts in the middle view.
    context: polygon(arc(0, 359.9, MIDDLE)),
    lines: `${folia} ${sulci}`,
  }
}
