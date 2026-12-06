import type { GameDefinition } from '../../game/types'
import { loadCaribbeanMap } from './map'
import { caribbean } from './places'

export const caribbeanGames: GameDefinition[] = [
  {
    id: 'caribbean',
    title: 'The Caribbean',
    group: 'Geography',
    noun: 'country or territory',
    places: caribbean.map(({ id, name, aliases, hint }) => ({ id, name, aliases, hint })),
    board: { kind: 'map', load: () => loadCaribbeanMap(caribbean) },
  },
]
