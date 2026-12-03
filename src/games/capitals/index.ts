import { countries } from '../../data/countries'
import type { Country } from '../../data/types'
import type { GameDefinition, Place } from '../../game/types'
import { regions } from '../countries'
import { loadCountriesMap } from '../countries/map'
import { loadCountriesGlobe } from '../globe'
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
    group: 'Geography',
    noun: 'capital',
    places: usStates.map((s) => ({ id: s.id, name: usCapitals[s.name], hint: s.name })),
    board: { kind: 'map', load: loadUsStatesMap },
  },
  ...regions.map(({ id, label, name, places, frame }) => ({
    id: `capitals-${id}`,
    title: `Capitals of ${name}`,
    group: 'Geography',
    region: { family: 'Capitals', label },
    noun: 'capital',
    places: places.map(capitalOf),
    board: {
      kind: 'map' as const,
      load: () => loadCountriesMap(places, frame),
      globe: () => loadCountriesGlobe(places),
    },
  })),
  {
    id: 'capitals-world',
    title: 'Every capital in the world',
    group: 'Geography',
    region: { family: 'Capitals', label: 'World' },
    noun: 'capital',
    places: countries.map(capitalOf),
    board: {
      kind: 'map',
      load: () => loadCountriesMap(countries, 'world'),
      globe: () => loadCountriesGlobe(countries, { world: true }),
    },
  },
]
