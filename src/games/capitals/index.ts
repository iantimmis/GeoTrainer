import { countries } from '../../data/countries'
import type { Country } from '../../data/types'
import type { GameDefinition, Place } from '../../game/types'
import { regions } from '../countries'
import { loadCountriesMap } from '../countries/map'
import { usCapitals } from '../us-states/capitals'
import { loadUsStatesMap } from '../us-states/map'
import { usStates } from '../us-states/places'

/** A capital to name, filling in its country's shape. */
const capitalOf = (c: Country): Place => ({
  id: c.id,
  name: c.capital,
  aliases: c.capitalAliases,
  hint: c.capital === c.name ? undefined : c.name,
})

export const capitalGames: GameDefinition[] = [
  {
    id: 'us-capitals',
    title: 'US state capitals',
    group: 'Capitals',
    noun: 'capital',
    places: usStates.map((s) => ({ id: s.id, name: usCapitals[s.name], hint: s.name })),
    board: { kind: 'map', load: loadUsStatesMap },
  },
  ...regions.map(({ id, continent, frame }) => {
    const set = countries.filter((c) => c.continent === continent)
    return {
      id: `capitals-${id}`,
      title: `Capitals of ${continent}`,
      group: 'Capitals',
      noun: 'capital',
      places: set.map(capitalOf),
      board: { kind: 'map' as const, load: () => loadCountriesMap(set, frame) },
    }
  }),
  {
    id: 'capitals-world',
    title: 'Every capital in the world',
    group: 'Capitals',
    noun: 'capital',
    places: countries.map(capitalOf),
    board: { kind: 'map', load: () => loadCountriesMap(countries, 'world') },
  },
]
