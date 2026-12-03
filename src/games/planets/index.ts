import type { GameDefinition } from '../../game/types'
import { bodyPlaces, drawSystem } from './system'

export const planetGames: GameDefinition[] = [
  {
    id: 'planets',
    title: 'Planets and moons',
    group: 'Science',
    noun: 'planet or moon',
    places: bodyPlaces,
    board: { kind: 'map', load: async () => drawSystem() },
  },
]
