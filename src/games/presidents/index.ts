import type { GameDefinition } from '../../game/types'
import { aliasesFor, presidents } from './presidents'

const COLUMNS = 9

export const presidentGames: GameDefinition[] = [
  {
    id: 'presidents',
    title: 'US presidents in order',
    group: 'History',
    noun: 'president',
    places: presidents.map(([name, , , extra], i) => ({ id: String(i + 1), name, aliases: aliasesFor(name, extra) })),
    board: {
      kind: 'table',
      columns: COLUMNS,
      aspect: 1.6,
      cell: (id) => {
        const i = Number(id) - 1
        const [, terms, year] = presidents[i]
        return {
          row: Math.floor(i / COLUMNS) + 1,
          col: (i % COLUMNS) + 1,
          label: String(year),
          number: terms.join(' & '),
        }
      },
    },
  },
]
