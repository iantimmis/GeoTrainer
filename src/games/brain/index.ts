import { nervePlaces, nerves } from './nerves'
import { areaPlaces, loadBrainAreas } from './areas'
import type { GameDefinition } from '../../game/types'

export const brainGames: GameDefinition[] = [
  {
    id: 'brain-areas',
    title: 'Areas of the brain',
    group: 'Human body',
    noun: 'area',
    places: areaPlaces,
    board: { kind: 'map', load: loadBrainAreas },
  },
  {
    id: 'cranial-nerves',
    title: 'Cranial nerves',
    group: 'Human body',
    noun: 'nerve',
    places: nervePlaces,
    board: {
      kind: 'table',
      columns: 3,
      aspect: 3,
      cell: (id) => {
        const i = nerves.findIndex(([, name]) => name.toLowerCase() === id)
        const [numeral, , job] = nerves[i]
        return { row: Math.floor(i / 3) + 1, col: (i % 3) + 1, label: job, number: numeral }
      },
    },
  },
]
