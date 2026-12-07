import type { MapData, Place } from '../../game/types'
import { blob, ellipse, polygon, type Pt } from '../draw'
import { arc, hindbrain, J, M, Q, rim } from './brain'

/**
 * The working areas of the cortex, on the brain seen from the left side, in a
 * 450 × 420 frame. The lobes are cut along the central sulcus and the strips
 * either side of it; the language and hearing areas sit on top as patches.
 */
const W = 450
const H = 420

/** A point on a straight line from a to b, `t` of the way along. */
const along = ([ax, ay]: Pt, [bx, by]: Pt, t: number): Pt => [ax + (bx - ax) * t, ay + (by - ay) * t]

// The frontal lobe's lower edge runs from the front of the temporal pole to M.
const P1 = along(rim(200), M, 0.85)
const P2 = along(rim(200), M, 0.72)
// The somatosensory strip ends a third of the way from M to J.
const S1 = along(M, J, 0.32)
// The primary visual cortex wraps the back of the brain.
const V: Pt = [372, 182]

export const areaPlaces: Place[] = [
  { id: 'prefrontal-cortex', name: 'Prefrontal cortex', aliases: ['Prefrontal'] },
  { id: 'premotor-cortex', name: 'Premotor cortex', aliases: ['Premotor area'] },
  { id: 'primary-motor-cortex', name: 'Primary motor cortex', aliases: ['Motor cortex', 'Motor strip'] },
  {
    id: 'primary-somatosensory-cortex',
    name: 'Primary somatosensory cortex',
    aliases: ['Somatosensory cortex', 'Sensory cortex', 'Sensory strip'],
  },
  {
    id: 'somatosensory-association-cortex',
    name: 'Somatosensory association cortex',
    aliases: ['Sensory association area', 'Somatosensory association area'],
  },
  { id: 'brocas-area', name: "Broca's area", aliases: ['Broca area', 'Brocas area'] },
  { id: 'wernickes-area', name: "Wernicke's area", aliases: ['Wernicke area', 'Wernickes area'] },
  { id: 'primary-auditory-cortex', name: 'Primary auditory cortex', aliases: ['Auditory cortex'] },
  { id: 'primary-visual-cortex', name: 'Primary visual cortex', aliases: ['Visual cortex', 'V1'] },
  { id: 'visual-association-cortex', name: 'Visual association cortex', aliases: ['Visual association area'] },
]

const areas: Record<string, string> = {
  'prefrontal-cortex': polygon([...arc(112, 200), P2]),
  'premotor-cortex': polygon([...arc(95, 112), P2, P1]),
  'primary-motor-cortex': polygon([...arc(80, 95), P1, M]),
  'primary-somatosensory-cortex': polygon([...arc(68, 80), M, S1]),
  'somatosensory-association-cortex': polygon([...arc(35, 68), S1, J, Q]),
  'primary-visual-cortex': polygon([...arc(338, 18), V]),
  'visual-association-cortex': polygon([...arc(18, 35), Q, V]) + polygon([...arc(320, 338), V, Q]),
  // Patches over the lobes, drawn last so they sit on top.
  'brocas-area': blob([
    [128, 176],
    [148, 164],
    [170, 168],
    [172, 182],
    [146, 188],
  ]),
  'primary-auditory-cortex': ellipse([232, 194], 20, 8, -6),
  'wernickes-area': blob([
    [268, 184],
    [292, 176],
    [312, 186],
    [304, 204],
    [278, 206],
  ]),
}

/** The temporal lobe and hindbrain, shown but not named in this game. */
const temporal = polygon([...arc(200, 320), Q, J, M])

export async function loadBrainAreas(): Promise<MapData> {
  return {
    width: W,
    height: H,
    shapes: Object.entries(areas).map(([id, d]) => ({ id, d })),
    context: temporal + Object.values(hindbrain(0, [254, 262])).join(''),
    // The central and lateral sulci.
    lines: `M${rim(80).join(',')} L${M.join(',')} M${rim(200).join(',')} L${M.join(',')} L${J.join(',')}`,
  }
}
