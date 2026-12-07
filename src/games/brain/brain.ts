import { band, blob, ellipse, type Pt } from '../draw'

/**
 * The outline of the brain from the side, facing left, shared by the drawings
 * of its functional areas.
 */
const SIDE = 0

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
