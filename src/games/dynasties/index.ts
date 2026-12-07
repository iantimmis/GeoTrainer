import type { GameDefinition, Place } from '../../game/types'
import { dynasties } from './dynasties'

const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-')

const all = dynasties.flatMap((row, r) =>
  row.map(([name, years, age, aliases = []], c) => ({ name, years, age, aliases, row: r + 1, col: c + 1 })),
)

const places: Place[] = all.map(({ name, age, aliases }) => ({
  id: slug(name),
  name,
  hint: age,
  aliases: [`${name} dynasty`, ...aliases],
}))

export const dynastyGames: GameDefinition[] = [
  {
    id: 'chinese-dynasties',
    title: 'Chinese dynasties',
    group: 'History',
    noun: 'dynasty',
    places,
    board: {
      kind: 'table',
      columns: 5,
      aspect: 2.6,
      cell: (id) => {
        const d = all.find((x) => slug(x.name) === id)!
        return { row: d.row, col: d.col, label: d.years, number: String(all.indexOf(d) + 1) }
      },
    },
  },
]
