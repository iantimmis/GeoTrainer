import { areaPlaces, loadBrainAreas } from './areas'
import type { GameDefinition, Place } from '../../game/types'
import { loadBrain } from './brain'

const parts: Place[] = [
  { id: 'frontal-lobe', name: 'Frontal lobe' },
  { id: 'parietal-lobe', name: 'Parietal lobe' },
  { id: 'temporal-lobe', name: 'Temporal lobe' },
  { id: 'occipital-lobe', name: 'Occipital lobe' },
  { id: 'cerebellum', name: 'Cerebellum' },
  { id: 'pons', name: 'Pons' },
  { id: 'medulla-oblongata', name: 'Medulla oblongata', aliases: ['Medulla'] },
  { id: 'spinal-cord', name: 'Spinal cord' },
  { id: 'corpus-callosum', name: 'Corpus callosum' },
  { id: 'thalamus', name: 'Thalamus' },
  { id: 'hypothalamus', name: 'Hypothalamus' },
  { id: 'pituitary-gland', name: 'Pituitary gland', aliases: ['Pituitary', 'Hypophysis'] },
  { id: 'pineal-gland', name: 'Pineal gland', aliases: ['Pineal', 'Pineal body'] },
  { id: 'midbrain', name: 'Midbrain', aliases: ['Mid brain', 'Mesencephalon'] },
]

export const brainGames: GameDefinition[] = [
  {
    id: 'brain',
    title: 'Parts of the brain',
    group: 'Human body',
    noun: 'part',
    places: parts,
    board: { kind: 'map', load: loadBrain },
  },
  {
    id: 'brain-areas',
    title: 'Areas of the brain',
    group: 'Human body',
    noun: 'area',
    places: areaPlaces,
    board: { kind: 'map', load: loadBrainAreas },
  },
]
