import { countries } from '../../data/countries'
import { loadCountriesMap } from '../countries/map'
import type { GameDefinition } from '../../game/types'

/** How many countries a letter asks for, when it has that many. */
const GOAL = 5

/** A name's first letter, without its accent: Côte d'Ivoire is under C. */
const initial = (name: string) => name.normalize('NFD')[0].toUpperCase()

const letters = [...new Set(countries.map((c) => initial(c.name)))].sort()

/**
 * A letter comes up and you name five countries that start with it (fewer for
 * Q, O and the like). Each one lights up on a blank world map, and the rest that
 * also count are shown at the end. Played letter after letter.
 */
export const letterGames: GameDefinition[] = letters.map((letter) => {
  const set = countries.filter((c) => initial(c.name) === letter)
  const goal = Math.min(GOAL, set.length)
  return {
    id: `letter-${letter.toLowerCase()}`,
    title: 'Countries by letter',
    group: 'Geography',
    region: {
      family: 'Countries by letter',
      label: letter,
      unit: 'letter',
      phrase: `${goal === 1 ? 'the country' : `${goal} countries`} starting with ${letter}`,
      tour: true,
    },
    noun: 'country',
    places: set,
    goal,
    board: {
      kind: 'map',
      load: async () => ({ ...(await loadCountriesMap(set, 'world')), keepContext: true }),
      modes: ['blank', 'type'],
    },
  }
})
