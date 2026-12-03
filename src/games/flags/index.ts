import { countries } from '../../data/countries'
import type { Continent } from '../../data/types'
import type { GameDefinition } from '../../game/types'
import { flagUrl } from './urls'

const alpha2 = new Map(countries.map((c) => [c.id, c.alpha2]))
const continentOf = new Map(countries.map((c) => [c.id, c.continent]))
const board = {
  kind: 'flags' as const,
  flagUrl: (id: string) => flagUrl(alpha2.get(id) ?? ''),
  region: (id: string) => continentOf.get(id) ?? '',
}

const continents: { id: string; continent: Continent }[] = [
  { id: 'africa', continent: 'Africa' },
  { id: 'europe', continent: 'Europe' },
  { id: 'asia', continent: 'Asia' },
  { id: 'north-america', continent: 'North America' },
  { id: 'south-america', continent: 'South America' },
  { id: 'oceania', continent: 'Oceania' },
]

export const flagGames: GameDefinition[] = [
  ...continents.map(({ id, continent }) => ({
    id: `flags-${id}`,
    title: `Flags of ${continent}`,
    group: 'Flags',
    noun: 'country',
    places: countries.filter((c) => c.continent === continent),
    board,
  })),
  {
    id: 'flags-world',
    title: 'Every flag in the world',
    group: 'Flags',
    noun: 'country',
    places: countries,
    board,
  },
]
