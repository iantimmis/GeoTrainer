import { countries } from '../../data/countries'
import type { GameDefinition } from '../../game/types'
import { loadCombinedMap } from './map'
import { makePuzzles } from './puzzles'

const byId = new Map(countries.map((c) => [c.id, c]))

/**
 * Neighbouring countries merged into one outline with no borders inside:
 * name every country in the shape. Played one shape after another.
 */
export const combinedGames: GameDefinition[] = makePuzzles().map((ids) => ({
  id: `combined-${ids.map((id) => id.toLowerCase()).join('-')}`,
  title: 'Combined outlines',
  group: 'Geography',
  region: {
    family: 'Combined outlines',
    label: `${ids.length} countries`,
    unit: 'shape',
    phrase: `the ${ids.length} countries in this shape`,
    tour: true,
  },
  noun: 'country',
  places: ids.map((id) => byId.get(id)!),
  board: { kind: 'map', load: () => loadCombinedMap(ids), modes: ['blank', 'type'] },
}))
