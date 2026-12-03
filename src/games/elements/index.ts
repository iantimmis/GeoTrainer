import type { GameDefinition } from '../../game/types'
import { cellOf, elementAliases, elements } from './elements'

export const elementGames: GameDefinition[] = [
  {
    id: 'periodic-table',
    title: 'The periodic table',
    group: 'Science',
    noun: 'element',
    places: elements.map(([, name], i) => ({ id: String(i + 1), name, aliases: elementAliases[name] })),
    board: {
      kind: 'table',
      columns: 18,
      spacerAfter: 7,
      cell: (id) => {
        const z = Number(id)
        return { ...cellOf(z), label: elements[z - 1][0], number: id }
      },
    },
  },
]
