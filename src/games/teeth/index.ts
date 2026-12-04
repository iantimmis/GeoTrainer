import type { GameDefinition, Place } from '../../game/types'
import { loadMouth } from './mouth'

const kinds: Place[] = [
  { id: 'central-incisor', name: 'Central incisor', aliases: ['Central incisors', 'Front tooth', 'Front teeth'] },
  { id: 'lateral-incisor', name: 'Lateral incisor', aliases: ['Lateral incisors'] },
  { id: 'canine', name: 'Canine', aliases: ['Canines', 'Cuspid', 'Eye tooth', 'Eyetooth', 'Fang'] },
  { id: 'first-premolar', name: 'First premolar', aliases: ['First premolars', 'First bicuspid'] },
  { id: 'second-premolar', name: 'Second premolar', aliases: ['Second premolars', 'Second bicuspid'] },
  { id: 'first-molar', name: 'First molar', aliases: ['First molars'] },
  { id: 'second-molar', name: 'Second molar', aliases: ['Second molars'] },
  { id: 'third-molar', name: 'Third molar', aliases: ['Third molars', 'Wisdom tooth', 'Wisdom teeth'] },
]

export const teethGames: GameDefinition[] = [
  {
    id: 'teeth',
    title: 'Teeth',
    group: 'Human body',
    noun: 'tooth',
    places: kinds,
    board: { kind: 'map', load: loadMouth },
  },
]
