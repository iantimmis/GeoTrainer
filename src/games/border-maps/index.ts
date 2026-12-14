import { countries } from '../../data/countries'
import type { GameDefinition } from '../../game/types'
import { loadBorderMap } from './map'

/**
 * A map of borders with one country in the middle: name it. Played one map
 * after another, every country in turn.
 */
export const borderMapGames: GameDefinition[] = countries.map((c) => ({
  id: `border-map-${c.id.toLowerCase()}`,
  title: 'Country from its borders',
  group: 'Geography',
  region: {
    family: 'Country from its borders',
    label: c.name,
    unit: 'map',
    phrase: 'the country in the middle',
    tour: true,
  },
  noun: 'country',
  places: [c],
  board: { kind: 'map', load: () => loadBorderMap(c), modes: ['type'] },
}))
