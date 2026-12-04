import type { GameDefinition } from '../../game/types'
import { islands } from './islands'
import { loadIslandsMap } from './map'

export const islandGames: GameDefinition[] = [
  {
    id: 'islands',
    title: 'Islands of the world',
    group: 'Geography',
    noun: 'island',
    places: islands.map(({ id, name, aliases }) => ({ id, name, aliases })),
    board: { kind: 'map', load: () => loadIslandsMap(islands) },
  },
]
