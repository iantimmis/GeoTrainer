import { countries } from '../../data/countries'
import type { Continent, Country } from '../../data/types'
import type { GameDefinition } from '../../game/types'
import { loadCountriesMap, type Frame } from './map'

/** The island nations of the Lesser Antilles, which get a quiz of their own. */
export const LESSER_ANTILLES_IDS = new Set(['ATG', 'BRB', 'DMA', 'GRD', 'KNA', 'LCA', 'VCT', 'TTO'])

export interface Region {
  id: string
  /** How titles name the region, e.g. "Countries of Africa", "Capitals of the Lesser Antilles". */
  name: string
  places: Country[]
  frame: Frame
}

const ofContinent = (continent: Continent) => countries.filter((c) => c.continent === continent)

/** Regions with the map frame each is drawn in. */
export const regions: Region[] = [
  {
    id: 'africa',
    name: 'Africa',
    places: ofContinent('Africa'),
    frame: { bounds: [[-26, -36], [58, 38]], width: 900, height: 900 },
  },
  {
    id: 'europe',
    name: 'Europe',
    places: ofContinent('Europe'),
    frame: {
      bounds: [[-25, 34], [45, 71]],
      width: 975,
      height: 820,
      insets: [{ label: 'Alps and Italy', bounds: [[1, 35.5], [15.5, 47.8]] }],
    },
  },
  {
    id: 'asia',
    name: 'Asia',
    places: ofContinent('Asia'),
    frame: { bounds: [[26, -11], [150, 55]], width: 975, height: 700 },
  },
  {
    id: 'north-america',
    name: 'North America',
    // The Lesser Antilles have a quiz of their own, so North America is the mainland and the larger islands.
    places: ofContinent('North America').filter((c) => !LESSER_ANTILLES_IDS.has(c.id)),
    frame: { bounds: [[-168, 7], [-55, 72]], width: 900, height: 820 },
  },
  {
    id: 'lesser-antilles',
    name: 'the Lesser Antilles',
    places: countries.filter((c) => LESSER_ANTILLES_IDS.has(c.id)),
    frame: { bounds: [[-67.5, 9.6], [-58.5, 18.6]], width: 900, height: 880, ringIslands: true },
  },
  {
    id: 'south-america',
    name: 'South America',
    places: ofContinent('South America'),
    frame: { bounds: [[-82, -56], [-34, 13]], width: 700, height: 900 },
  },
  {
    id: 'oceania',
    name: 'Oceania',
    places: ofContinent('Oceania'),
    frame: { bounds: [[110, -48], [190, 12]], width: 975, height: 760 },
  },
]

export const countryGames: GameDefinition[] = [
  ...regions.map(({ id, name, places, frame }) => ({
    id,
    title: `Countries of ${name}`,
    group: 'Countries',
    noun: 'country',
    places,
    board: { kind: 'map' as const, load: () => loadCountriesMap(places, frame) },
  })),
  {
    id: 'world',
    title: 'Every country in the world',
    group: 'Countries',
    noun: 'country',
    places: countries,
    board: { kind: 'map', load: () => loadCountriesMap(countries, 'world') },
  },
]
