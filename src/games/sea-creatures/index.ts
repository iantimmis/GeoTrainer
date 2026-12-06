import pictures from '../../data/sea-creatures.json'
import type { GameDefinition } from '../../game/types'
import { creatures } from './creatures'

const pictureOf = pictures as Record<string, string>
const order = new Map(creatures.map((c, i) => [c.id, String(i + 1)]))

export const seaCreatureGames: GameDefinition[] = [
  {
    id: 'sea-creatures',
    title: 'Sea creatures',
    group: 'Science',
    noun: 'sea creature',
    places: creatures.map(({ id, name, aliases }) => ({ id, name, aliases })),
    board: {
      kind: 'gallery',
      imageUrl: (id) => pictureOf[id],
      label: (id) => order.get(id) ?? '',
      photos: true,
    },
  },
]
