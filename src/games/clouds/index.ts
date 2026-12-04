import type { GameDefinition, Place } from '../../game/types'
import { loadSky } from './sky'

const kinds: Place[] = [
  { id: 'cirrus', name: 'Cirrus' },
  { id: 'cirrocumulus', name: 'Cirrocumulus' },
  { id: 'cirrostratus', name: 'Cirrostratus' },
  { id: 'altocumulus', name: 'Altocumulus' },
  { id: 'altostratus', name: 'Altostratus' },
  { id: 'nimbostratus', name: 'Nimbostratus' },
  { id: 'stratocumulus', name: 'Stratocumulus' },
  { id: 'stratus', name: 'Stratus' },
  { id: 'cumulus', name: 'Cumulus' },
  { id: 'cumulonimbus', name: 'Cumulonimbus', aliases: ['Thunderhead', 'Thundercloud', 'Thunder cloud'] },
]

export const cloudGames: GameDefinition[] = [
  {
    id: 'clouds',
    title: 'Cloud types',
    group: 'Science',
    noun: 'cloud',
    places: kinds,
    board: { kind: 'map', load: loadSky },
  },
]
