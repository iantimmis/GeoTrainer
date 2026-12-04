import type { MapData } from '../../game/types'
import { band, blob, ellipse, mirrorX, type Pt } from '../draw'

/**
 * A front view of the head and torso, 400 × 660, with the major organs drawn
 * where they sit. The body's right is the viewer's left, as in an anatomy
 * chart. Paired organs (lungs, kidneys) are one place.
 */
const W = 400
const H = 660
const MID = W / 2

const silhouette =
  ellipse([MID, 68], 50, 60) +
  blob([
    [178, 118],
    [222, 118],
    [226, 168],
    [300, 182],
    [318, 210],
    [306, 330],
    [290, 430],
    [300, 540],
    [292, 620],
    [250, 650],
    [150, 650],
    [108, 620],
    [100, 540],
    [110, 430],
    [94, 330],
    [82, 210],
    [100, 182],
    [174, 168],
  ])

const rightLung: Pt[] = [
  [188, 206],
  [192, 300],
  [186, 346],
  [150, 356],
  [118, 344],
  [118, 280],
  [134, 226],
  [160, 204],
]
const leftLung: Pt[] = [
  [212, 206],
  [240, 204],
  [266, 226],
  [282, 280],
  [282, 344],
  [256, 356],
  [236, 350],
  [228, 316],
  [210, 300],
]

export const organs: Record<string, string> = {
  brain: blob([
    [160, 48],
    [186, 24],
    [222, 24],
    [242, 44],
    [246, 70],
    [230, 86],
    [200, 90],
    [168, 86],
    [154, 70],
  ]),
  thyroid: ellipse([189, 150], 10, 7, 20) + ellipse([211, 150], 10, 7, -20),
  trachea: band(
    [
      [MID, 130],
      [MID, 212],
    ],
    12,
  ),
  lungs: blob(rightLung) + blob(leftLung),
  heart: blob([
    [196, 278],
    [222, 266],
    [244, 276],
    [250, 302],
    [236, 330],
    [212, 344],
    [196, 326],
    [190, 300],
  ]),
  liver: blob([
    [112, 366],
    [160, 356],
    [214, 356],
    [250, 364],
    [238, 384],
    [196, 402],
    [146, 420],
    [116, 410],
  ]),
  gallbladder: ellipse([176, 414], 8, 13, -15),
  stomach: blob([
    [234, 368],
    [262, 362],
    [278, 380],
    [276, 414],
    [256, 438],
    [226, 444],
    [208, 432],
    [226, 420],
    [244, 402],
    [238, 384],
  ]),
  spleen: ellipse([292, 394], 9, 19, -20),
  pancreas: band(
    [
      [188, 452],
      [226, 450],
      [262, 438],
    ],
    11,
  ),
  kidneys: blob([
    [126, 446],
    [148, 440],
    [156, 460],
    [146, 484],
    [126, 480],
    [120, 462],
  ]).concat(
    blob(
      mirrorX(
        [
          [126, 452],
          [148, 446],
          [156, 466],
          [146, 490],
          [126, 486],
          [120, 468],
        ],
        MID,
      ),
    ),
  ),
  'large-intestine': band(
    [
      [134, 580],
      [134, 504],
      [150, 496],
      [250, 496],
      [266, 504],
      [266, 572],
      [246, 592],
      [216, 596],
    ],
    17,
  ),
  'small-intestine': blob([
    [158, 518],
    [200, 512],
    [242, 518],
    [250, 548],
    [240, 574],
    [200, 582],
    [160, 574],
    [150, 548],
  ]),
  appendix: band(
    [
      [138, 592],
      [142, 612],
    ],
    6,
  ),
  bladder: ellipse([MID, 618], 20, 15),
}

/** Coils drawn over the small intestine, never clickable. */
const coils = [530, 546, 562].map((y) => `M168,${y} q11,-7 22,0 t22,0 t22,0`).join(' ')

export async function loadOrgans(): Promise<MapData> {
  return {
    width: W,
    height: H,
    shapes: Object.entries(organs).map(([id, d]) => ({ id, d })),
    context: silhouette,
    lines: coils,
  }
}
