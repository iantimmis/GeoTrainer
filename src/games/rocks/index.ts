import type { GameDefinition } from '../../game/types'
import { rocks, type Kind } from './rocks'

/** One column per kind of rock, then the minerals in order of hardness. */
const KINDS: Kind[] = ['Igneous', 'Sedimentary', 'Metamorphic', 'Mineral']

const slug = (name: string) => name.toLowerCase()

export const rockGames: GameDefinition[] = [
  {
    id: 'rocks',
    title: 'Rocks and minerals',
    group: 'Science',
    noun: 'rock or mineral',
    places: rocks.map(([name, , , aliases]) => ({ id: slug(name), name, aliases })),
    board: {
      kind: 'table',
      columns: KINDS.length,
      aspect: 3,
      cell: (id) => {
        const [, kind, hint] = rocks.find(([n]) => slug(n) === id)!
        const row = rocks.filter(([, k]) => k === kind).findIndex(([n]) => slug(n) === id) + 1
        return { row, col: KINDS.indexOf(kind) + 1, label: hint, number: kind }
      },
    },
  },
]
