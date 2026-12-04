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

const continents: { id: string; continent: Continent; label: string }[] = [
  { id: 'africa', continent: 'Africa', label: 'Africa' },
  { id: 'europe', continent: 'Europe', label: 'Europe' },
  { id: 'asia', continent: 'Asia', label: 'Asia' },
  { id: 'north-america', continent: 'North America', label: 'N. America' },
  { id: 'south-america', continent: 'South America', label: 'S. America' },
  { id: 'oceania', continent: 'Oceania', label: 'Oceania' },
]

export const flagGames: GameDefinition[] = [
  ...continents.map(({ id, continent, label }) => ({
    id: `flags-${id}`,
    title: `Flags of ${continent}`,
    group: 'Geography',
    region: { family: 'Countries by flag', label },
    noun: 'country',
    places: countries.filter((c) => c.continent === continent),
    board,
  })),
  {
    id: 'flags-world',
    title: 'Every flag in the world',
    group: 'Geography',
    region: { family: 'Countries by flag', label: 'World' },
    noun: 'country',
    places: countries,
    board,
  },
]
