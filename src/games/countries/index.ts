import { countries } from '../../data/countries'
import type { Continent } from '../../data/types'
import type { GameDefinition } from '../../game/types'
import { LESSER_ANTILLES, loadCountriesMap, type Frame } from './map'

/** Continents with the map frame each is drawn in. */
export const regions: { id: string; continent: Continent; title: string; frame: Frame }[] = [
  {
    id: 'africa',
    continent: 'Africa',
    title: 'Countries of Africa',
    frame: { bounds: [[-26, -36], [58, 38]], width: 900, height: 900 },
  },
  {
    id: 'europe',
    continent: 'Europe',
    title: 'Countries of Europe',
    frame: {
      bounds: [[-25, 34], [45, 71]],
      width: 975,
      height: 820,
      insets: [{ label: 'Alps and Italy', bounds: [[1, 35.5], [15.5, 47.8]], box: [16, 300, 250, 220] }],
    },
  },
  {
    id: 'asia',
    continent: 'Asia',
    title: 'Countries of Asia',
    frame: { bounds: [[26, -11], [150, 55]], width: 975, height: 700 },
  },
  {
    id: 'north-america',
    continent: 'North America',
    title: 'Countries of North America',
    frame: {
      bounds: [[-168, 7], [-55, 72]],
      width: 900,
      height: 820,
      insets: [{ ...LESSER_ANTILLES, box: [16, 400, 240, 404] }],
    },
  },
  {
    id: 'south-america',
    continent: 'South America',
    title: 'Countries of South America',
    frame: { bounds: [[-82, -56], [-34, 13]], width: 700, height: 900 },
  },
  {
    id: 'oceania',
    continent: 'Oceania',
    title: 'Countries of Oceania',
    frame: { bounds: [[110, -48], [190, 12]], width: 975, height: 760 },
  },
]

export const countryGames: GameDefinition[] = [
  ...regions.map(({ id, continent, title, frame }) => {
    const places = countries.filter((c) => c.continent === continent)
    return {
      id,
      title,
      group: 'Countries',
      noun: 'country',
      places,
      board: { kind: 'map' as const, load: () => loadCountriesMap(places, frame) },
    }
  }),
  {
    id: 'world',
    title: 'Every country in the world',
    group: 'Countries',
    noun: 'country',
    places: countries,
    board: { kind: 'map', load: () => loadCountriesMap(countries, 'world') },
  },
]
