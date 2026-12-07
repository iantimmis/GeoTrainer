import type { GameDefinition, ModelData, Place } from '../../game/types'
import { buildBrain, SHELL } from './anatomy'

export const brainPlaces: Place[] = [
  { id: 'frontal-lobe', name: 'Frontal lobe' },
  { id: 'parietal-lobe', name: 'Parietal lobe' },
  { id: 'temporal-lobe', name: 'Temporal lobe' },
  { id: 'occipital-lobe', name: 'Occipital lobe' },
  { id: 'cerebellum', name: 'Cerebellum' },
  { id: 'midbrain', name: 'Midbrain', aliases: ['Mid brain', 'Mesencephalon'] },
  { id: 'pons', name: 'Pons' },
  { id: 'medulla-oblongata', name: 'Medulla oblongata', aliases: ['Medulla'] },
  { id: 'spinal-cord', name: 'Spinal cord' },
  { id: 'corpus-callosum', name: 'Corpus callosum' },
  { id: 'thalamus', name: 'Thalamus' },
  { id: 'hypothalamus', name: 'Hypothalamus' },
  { id: 'pituitary-gland', name: 'Pituitary gland', aliases: ['Pituitary', 'Hypophysis'] },
  { id: 'pineal-gland', name: 'Pineal gland', aliases: ['Pineal', 'Pineal body'] },
  { id: 'hippocampus', name: 'Hippocampus' },
  { id: 'amygdala', name: 'Amygdala' },
  {
    id: 'basal-ganglia',
    name: 'Basal ganglia',
    hint: 'Caudate, putamen, globus pallidus',
    aliases: ['Basal nuclei', 'Striatum', 'Caudate nucleus', 'Caudate', 'Putamen', 'Globus pallidus'],
  },
  { id: 'fornix', name: 'Fornix' },
  { id: 'olfactory-bulb', name: 'Olfactory bulb', aliases: ['Olfactory bulbs', 'Olfactory tract'] },
]

let built: Promise<ModelData> | undefined

/** Builds the model the first time it is asked for, after the screen has had a chance to draw. */
export function loadBrainModel(): Promise<ModelData> {
  built ??= new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({
          parts: buildBrain(),
          shell: SHELL,
          // From the front left and a little above, the way anatomy books show it.
          camera: { yaw: -0.95, pitch: 0.28, distance: 3.9, target: [0, -0.16, -0.03] },
        }),
      0,
    ),
  )
  return built
}

export const brain3dGames: GameDefinition[] = [
  {
    id: 'brain-3d',
    title: 'Parts of the brain',
    group: 'Human body',
    noun: 'part',
    places: brainPlaces,
    board: { kind: 'model', load: loadBrainModel },
  },
]
