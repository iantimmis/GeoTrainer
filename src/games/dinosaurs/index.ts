import type { GameDefinition } from '../../game/types'
import { dinosaurAliases, dinosaurs, type Period } from './dinosaurs'

const COLUMNS = 6
const PERIODS: Period[] = ['Triassic', 'Jurassic', 'Cretaceous']

/** Each period starts a new row, oldest first, so the table reads as a timeline. */
const cells = (() => {
  const out = new Map<string, { row: number; col: number }>()
  let row = 1
  for (const period of PERIODS) {
    const here = dinosaurs.filter(([, p]) => p === period)
    here.forEach(([name], i) => out.set(name, { row: row + Math.floor(i / COLUMNS), col: (i % COLUMNS) + 1 }))
    row += Math.ceil(here.length / COLUMNS)
  }
  return out
})()

const slug = (name: string) => name.toLowerCase()

export const dinosaurGames: GameDefinition[] = [
  {
    id: 'dinosaurs',
    title: 'Dinosaurs',
    group: 'Science',
    noun: 'dinosaur',
    places: dinosaurs.map(([name]) => ({ id: slug(name), name, aliases: dinosaurAliases[name] })),
    board: {
      kind: 'table',
      columns: COLUMNS,
      aspect: 2.6,
      cell: (id) => {
        const [name, period, group] = dinosaurs.find(([n]) => slug(n) === id)!
        return { ...cells.get(name)!, label: group, number: period }
      },
    },
  },
]
