import { ellipsoid, merge, mirror, smax, smin, split, surface, tube, type Mesh, type Sdf } from '../../model3d/mesh'
import { noise3 } from '../../model3d/noise'
import type { ModelPart } from '../../model3d/renderer'
import { clamp, smoothstep, type Vec3 } from '../../model3d/vec'

/*
 * A stylised brain built from smooth shapes, in units of about 15 cm:
 * x runs to the right, y up and z toward the face. The right half is
 * modelled and mirrored for the left.
 */

/** Height of the lateral (Sylvian) fissure along the side of the brain. */
const sylvian = (z: number) => -0.15 + (0.4 - z) * 0.25
/** Front-to-back position of the central sulcus at a given height. */
const central = (y: number) => 0.14 - y * 0.3

/** The right cerebral hemisphere as a solid. */
const hemisphere: Sdf = (p) => {
  const [x, y, z] = p
  let d = ellipsoid([0.3, 0.12, -0.02], [0.4, 0.5, 0.84])(p)
  d = smin(d, ellipsoid([0.4, -0.17, 0.02], [0.25, 0.21, 0.42])(p), 0.08)
  // The flat underside of the frontal lobe, over the eyes.
  d = smax(d, -(y + 0.17) - (1 - smoothstep(0.3, 0.5, z)), 0.05)
  // The underside of the occipital lobe, resting on the cerebellum.
  d = smax(d, -(y + 0.24) - (1 - smoothstep(-0.25, -0.45, z)), 0.05)
  // The flat inner face, across the gap from the other hemisphere.
  return smax(d, -(x - 0.015), 0.03)
}

/** Which lobe a point on the hemisphere belongs to. */
function lobe([, y, z]: Vec3): string {
  if (z < -0.55 - 0.08 * y) return 'occipital-lobe'
  if (y < sylvian(z) && z > -0.6 && z < 0.44) return 'temporal-lobe'
  if (z > central(y)) return 'frontal-lobe'
  return 'parietal-lobe'
}

/** Folds of the cortex: thin wandering grooves, plus the two big ones that divide the lobes. */
function gyri(p: Vec3, n: Vec3) {
  const [x, y, z] = p
  const g = noise3(x * 7 + 3.1, y * 7, z * 7)
  const g2 = noise3(x * 13, y * 13 + 7.7, z * 13)
  let groove = Math.exp(-((g / 0.085) ** 2)) * 0.022 + Math.exp(-((g2 / 0.07) ** 2)) * 0.007
  const lateral = smoothstep(0.12, 0.3, x) * smoothstep(-0.65, -0.35, z) * (1 - smoothstep(0.38, 0.46, z))
  groove += lateral * Math.exp(-(((y - sylvian(z)) / 0.03) ** 2)) * 0.075
  groove += smoothstep(-0.06, 0.04, y - sylvian(z)) * Math.exp(-(((z - central(y)) / 0.018) ** 2)) * 0.035
  groove += (1 - smoothstep(0.03, 0.12, x)) * Math.exp(-(((z + 0.55 + 0.08 * y) / 0.02) ** 2)) * 0.03
  // Facing straight down, the folds are shallower.
  groove *= 0.6 + 0.4 * clamp(1 + n[1], 0, 1)
  return { offset: -groove, shade: 1 - clamp(groove / 0.04, 0, 1) * 0.55 }
}

/** The cerebellum: two hemispheres and the vermis between, finely ridged across. */
const cerebellumSolid: Sdf = (p) => {
  const [x] = p
  const side = ellipsoid([0.2, -0.42, -0.48], [0.3, 0.17, 0.27])
  return smin(smin(side(p), side([-x, p[1], p[2]]), 0.05), ellipsoid([0, -0.41, -0.53], [0.11, 0.16, 0.22])(p), 0.06)
}

function folia(p: Vec3) {
  const a = Math.atan2(p[1] + 0.42, p[2] + 0.46)
  const s = Math.sin(a * 30 + noise3(p[0] * 3, p[1] * 3, p[2] * 3) * 0.6)
  const groove = Math.exp(-(s * s) / 0.12)
  return { offset: -groove * 0.012, shade: 1 - groove * 0.4 }
}

/** Both halves of a paired structure. */
const pair = (mesh: Mesh) => merge([mesh, mirror(mesh)])

const blob = (c: Vec3, r: Vec3, detail = 18) => surface(ellipsoid(c, r), c, detail)

/** Builds every part of the model; the heavy work runs once, when the game opens. */
export function buildBrain(): ModelPart[] {
  const right = surface(hemisphere, [0.3, 0.05, 0], 84, gyri)
  const lobes = split(right, lobe)
  const parts: ModelPart[] = [...lobes].map(([id, mesh]) => ({ id, mesh: pair(mesh) }))

  parts.push({ id: 'cerebellum', mesh: surface(cerebellumSolid, [0, -0.42, -0.48], 72, folia) })

  // The brainstem, top to bottom, leaning slightly back as it descends.
  parts.push({
    id: 'midbrain',
    mesh: tube(
      [
        [0, -0.04, -0.07],
        [0, -0.16, -0.07],
        [0, -0.29, -0.06],
      ],
      () => [0.11, 0.08],
      { side: [1, 0, 0] },
    ),
  })
  parts.push({
    id: 'pons',
    mesh: surface(ellipsoid([0, -0.38, -0.01], [0.13, 0.11, 0.1]), [0, -0.38, -0.01], 24, (p) => {
      const s = Math.sin(p[1] * 140)
      return { offset: 0, shade: 0.9 + 0.1 * s }
    }),
  })
  parts.push({
    id: 'medulla-oblongata',
    mesh: tube(
      [
        [0, -0.45, -0.07],
        [0, -0.57, -0.09],
        [0, -0.68, -0.11],
      ],
      (t) => 0.075 - t * 0.025,
    ),
  })
  parts.push({
    id: 'spinal-cord',
    mesh: tube(
      [
        [0, -0.66, -0.11],
        [0, -0.84, -0.12],
        [0, -1.02, -0.12],
      ],
      () => 0.045,
    ),
  })

  // Deep structures, hidden inside the hemispheres.
  parts.push({ id: 'thalamus', mesh: pair(blob([0.085, 0.0, -0.1], [0.075, 0.075, 0.15])) })
  parts.push({ id: 'hypothalamus', mesh: blob([0, -0.11, 0.04], [0.07, 0.05, 0.08]) })
  parts.push({
    id: 'pituitary-gland',
    mesh: merge([
      blob([0, -0.26, 0.08], [0.045, 0.035, 0.04]),
      tube(
        [
          [0, -0.14, 0.05],
          [0, -0.2, 0.065],
          [0, -0.245, 0.075],
        ],
        () => 0.013,
        { segments: 10, rings: 12 },
      ),
    ]),
  })
  parts.push({ id: 'pineal-gland', mesh: blob([0, -0.02, -0.28], [0.025, 0.025, 0.035], 12) })
  parts.push({
    id: 'corpus-callosum',
    mesh: tube(
      [
        [0, -0.02, 0.18],
        [0, 0.03, 0.3],
        [0, 0.13, 0.34],
        [0, 0.23, 0.22],
        [0, 0.265, 0.0],
        [0, 0.24, -0.2],
        [0, 0.15, -0.32],
        [0, 0.08, -0.29],
      ],
      (t) => [0.15, 0.025 + 0.02 * smoothstep(0.75, 0.88, t) + 0.012 * (1 - smoothstep(0.15, 0.3, t))],
      { side: [1, 0, 0], rings: 96 },
    ),
  })
  parts.push({
    id: 'fornix',
    mesh: pair(
      tube(
        [
          [0.06, 0.06, -0.28],
          [0.045, 0.17, -0.18],
          [0.03, 0.2, 0.0],
          [0.025, 0.14, 0.12],
          [0.025, 0.04, 0.15],
          [0.03, -0.08, 0.09],
        ],
        () => 0.017,
        { segments: 12 },
      ),
    ),
  })
  parts.push({
    id: 'basal-ganglia',
    mesh: pair(
      merge([
        // Caudate nucleus: a C-shaped tail curling back and down into the temporal lobe.
        tube(
          [
            [0.13, 0.08, 0.24],
            [0.15, 0.15, 0.12],
            [0.17, 0.18, -0.05],
            [0.2, 0.15, -0.22],
            [0.27, 0.05, -0.3],
            [0.32, -0.08, -0.22],
            [0.32, -0.14, -0.08],
          ],
          (t) => 0.065 * (1 - t) ** 1.6 + 0.012,
          { rings: 80 },
        ),
        // Putamen and globus pallidus.
        blob([0.27, 0.0, 0.07], [0.05, 0.1, 0.15]),
        blob([0.215, -0.01, 0.04], [0.035, 0.075, 0.09]),
      ]),
    ),
  })
  parts.push({
    id: 'hippocampus',
    mesh: pair(
      tube(
        [
          [0.26, -0.21, 0.07],
          [0.25, -0.18, -0.05],
          [0.22, -0.13, -0.17],
          [0.17, -0.05, -0.26],
          [0.12, 0.02, -0.27],
        ],
        (t) => 0.045 * (1 - t) + 0.016,
        { shade: (p) => 0.88 + 0.12 * Math.sin(p[2] * 90) },
      ),
    ),
  })
  parts.push({ id: 'amygdala', mesh: pair(blob([0.25, -0.2, 0.15], [0.05, 0.045, 0.055])) })
  parts.push({
    id: 'olfactory-bulb',
    mesh: pair(
      tube(
        [
          [0.07, -0.19, 0.28],
          [0.066, -0.2, 0.45],
          [0.062, -0.205, 0.6],
        ],
        (t) => 0.011 + 0.016 * smoothstep(0.6, 0.85, t),
        { segments: 12 },
      ),
    ),
  })
  return parts
}

/** The lobes wrap around everything else; see-through and deep views fade or hide them. */
export const SHELL = new Set(['frontal-lobe', 'parietal-lobe', 'temporal-lobe', 'occipital-lobe'])
