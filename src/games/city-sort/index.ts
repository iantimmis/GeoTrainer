import { countries } from '../../data/countries'
import type { GameDefinition, SortItem } from '../../game/types'
import { flagUrl } from '../flags/urls'
import { cities } from './cities'

const alpha2 = new Map(countries.map((c) => [c.id, c.alpha2]))

const items: SortItem[] = cities.map(([name, country, lat, lon]) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, '-'),
  name,
  flag: flagUrl(alpha2.get(country) ?? ''),
  value: lat,
  at: [lon, lat],
}))

const latitude = (lat: number) => `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}`

export const citySortGames: GameDefinition[] = [
  {
    id: 'city-sort',
    title: 'North to south',
    group: 'Geography',
    noun: 'city',
    places: items.map(({ id, name }) => ({ id, name })),
    board: { kind: 'sort', count: 7, ends: ['North', 'South'], items, minGap: 1.5, format: latitude },
  },
]
