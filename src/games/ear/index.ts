import type { GameDefinition } from '../../game/types'

export const earGames: GameDefinition[] = [
  {
    id: 'out-of-tune',
    title: 'Out of tune',
    group: 'Music',
    noun: 'group',
    places: [],
    board: { kind: 'tuning', count: 10 },
  },
]
