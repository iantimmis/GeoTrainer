import type { MapData } from '../../game/types'
import { band, blob, ellipse, type Pt } from '../draw'

/**
 * An animal cell in a 600 × 440 frame: the membrane round a pool of
 * cytoplasm, the nucleus, and the organelles around it. Parts that come in
 * several copies (mitochondria, ribosomes, lysosomes) are one place each.
 */
const W = 600
const H = 440
const C: Pt = [300, 220]

/** The cell's outline, a slightly wobbly oval, scaled by `k`. */
function outline(k: number): Pt[] {
  const pts: Pt[] = []
  for (let i = 0; i < 16; i++) {
    const t = (i / 16) * Math.PI * 2
    const r = k * (1 + 0.04 * Math.sin(3 * t) + 0.03 * Math.cos(5 * t))
    pts.push([C[0] + 262 * r * Math.cos(t), C[1] + 192 * r * Math.sin(t)])
  }
  return pts
}

/** An arc band round a centre, from one angle to another in degrees. */
function arcBand(c: Pt, r: number, from: number, to: number, w: number): string {
  const pts: Pt[] = []
  for (let d = from; d <= to; d += 6) {
    const t = (d * Math.PI) / 180
    pts.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)])
  }
  return band(pts, w)
}

/** A wavy band, for the smooth endoplasmic reticulum. */
function wave(start: Pt, length: number, amp: number, w: number): string {
  const pts: Pt[] = []
  for (let x = 0; x <= length; x += 4) pts.push([start[0] + x, start[1] + amp * Math.sin((x / length) * Math.PI * 3)])
  return band(pts, w)
}

const NUCLEUS: Pt = [250, 210]
const GOLGI: Pt = [440, 170]

const mitochondria: [Pt, number][] = [
  [[450, 300], 25],
  [[160, 95], -20],
  [[340, 345], 0],
]

const dot = (p: Pt, r: number) => ellipse(p, r, r)

/** Draw order matters: the cytoplasm first, then everything that sits in it. */
export const cellParts: Record<string, string> = {
  cytoplasm: blob(outline(0.955)),
  'cell-membrane': blob(outline(1)) + blob(outline(0.955).reverse()),
  nucleus: ellipse(NUCLEUS, 70, 58),
  nucleolus: ellipse([262, 200], 20, 17),
  'rough-er': [84, 98, 112].map((r) => arcBand(NUCLEUS, r, 110, 250, 7)).join(''),
  'smooth-er': wave([104, 328], 110, 7, 7) + wave([112, 350], 100, 6, 7),
  golgi: [40, 52, 64, 76].map((r) => arcBand(GOLGI, r, 142, 218, 8)).join(''),
  mitochondria: mitochondria.map(([p, deg]) => ellipse(p, 30, 14, deg)).join(''),
  lysosomes: (
    [
      [360, 108],
      [510, 190],
      [245, 340],
    ] as Pt[]
  )
    .map((p) => dot(p, 11))
    .join(''),
  vacuole: ellipse([110, 222], 32, 26),
  centrioles:
    band(
      [
        [342, 238],
        [362, 238],
      ],
      9,
    ) +
    band(
      [
        [374, 246],
        [374, 266],
      ],
      9,
    ),
  ribosomes: (
    [
      [300, 300],
      [320, 88],
      [120, 140],
      [420, 352],
      [500, 268],
      [200, 372],
      [404, 80],
      [525, 250],
      [290, 372],
      [130, 300],
    ] as Pt[]
  )
    .map((p) => dot(p, 4.5))
    .join(''),
}

/** Folds drawn inside each mitochondrion, never clickable. */
const cristae = mitochondria
  .map(([[x, y], deg]) => {
    const t = (deg * Math.PI) / 180
    const [ux, uy] = [Math.cos(t), Math.sin(t)]
    const at = (a: number, b: number) => `${(x + ux * a - uy * b).toFixed(1)},${(y + uy * a + ux * b).toFixed(1)}`
    return `M${at(-22, 0)} L${at(-14, -7)} L${at(-6, 7)} L${at(2, -7)} L${at(10, 7)} L${at(18, -6)} L${at(23, 0)}`
  })
  .join(' ')

export async function loadCell(): Promise<MapData> {
  return {
    width: W,
    height: H,
    shapes: Object.entries(cellParts).map(([id, d]) => ({ id, d })),
    lines: cristae,
  }
}
