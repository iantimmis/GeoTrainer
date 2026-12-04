import type { GameDefinition, Place } from '../../game/types'
import { loadCell } from './cell'

const parts: Place[] = [
  { id: 'cell-membrane', name: 'Cell membrane', aliases: ['Plasma membrane', 'Membrane'] },
  { id: 'cytoplasm', name: 'Cytoplasm', aliases: ['Cytosol'] },
  { id: 'nucleus', name: 'Nucleus' },
  { id: 'nucleolus', name: 'Nucleolus' },
  {
    id: 'rough-er',
    name: 'Rough endoplasmic reticulum',
    aliases: ['Rough ER', 'RER', 'Rough endoplasmic reticulum'],
  },
  {
    id: 'smooth-er',
    name: 'Smooth endoplasmic reticulum',
    aliases: ['Smooth ER', 'SER'],
  },
  { id: 'golgi', name: 'Golgi apparatus', aliases: ['Golgi', 'Golgi body', 'Golgi complex'] },
  { id: 'mitochondria', name: 'Mitochondria', aliases: ['Mitochondrion'] },
  { id: 'lysosomes', name: 'Lysosomes', aliases: ['Lysosome'] },
  { id: 'vacuole', name: 'Vacuole' },
  { id: 'centrioles', name: 'Centrioles', aliases: ['Centriole', 'Centrosome'] },
  { id: 'ribosomes', name: 'Ribosomes', aliases: ['Ribosome'] },
]

export const cellGames: GameDefinition[] = [
  {
    id: 'cell',
    title: 'Parts of a cell',
    group: 'Science',
    noun: 'part',
    places: parts,
    board: { kind: 'map', load: loadCell },
  },
]
