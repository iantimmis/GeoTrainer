import { countries } from '../../data/countries'
import type { Continent, Country } from '../../data/types'
import type { GameDefinition } from '../../game/types'
import { LESSER_ANTILLES, loadCountriesMap, type Frame } from './map'
import { loadCountryOutlines } from './outlines'
import { loadCountriesGlobe } from '../globe'

export interface Region {
  id: string
  /** Short name on the region picker, e.g. "N. America". */
  label: string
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
    label: 'Africa',
    name: 'Africa',
    places: ofContinent('Africa'),
    frame: {
      bounds: [
        [-26, -36],
        [58, 38],
      ],
      width: 900,
      height: 900,
    },
  },
  {
    id: 'europe',
    label: 'Europe',
    name: 'Europe',
    places: ofContinent('Europe'),
    frame: {
      bounds: [
        [-25, 34],
        [45, 71],
      ],
      width: 975,
      height: 820,
      insets: [
        {
          label: 'Alps and Italy',
          bounds: [
            [1, 35.5],
            [15.5, 47.8],
          ],
        },
      ],
    },
  },
  {
    id: 'asia',
    label: 'Asia',
    name: 'Asia',
    places: ofContinent('Asia'),
    frame: {
      bounds: [
        [26, -11],
        [150, 55],
      ],
      width: 975,
      height: 700,
    },
  },
  {
    id: 'north-america',
    label: 'N. America',
    name: 'North America',
    places: ofContinent('North America'),
    // The Lesser Antilles are a scatter of small islands, so they are magnified in a box beside the map.
    frame: {
      bounds: [
        [-168, 7],
        [-55, 72],
      ],
      width: 900,
      height: 820,
      insets: [LESSER_ANTILLES],
    },
  },
  {
    id: 'south-america',
    label: 'S. America',
    name: 'South America',
    places: ofContinent('South America'),
    frame: {
      bounds: [
        [-82, -56],
        [-34, 13],
      ],
      width: 700,
      height: 900,
    },
  },
  {
    id: 'oceania',
    label: 'Oceania',
    name: 'Oceania',
    places: ofContinent('Oceania'),
    frame: {
      bounds: [
        [110, -48],
        [190, 12],
      ],
      width: 975,
      height: 760,
    },
  },
]

const continentOf = new Map(countries.map((c) => [c.id, c.continent]))
/** Outline mode's wrong options come from the same continent. */
const outlines = { load: loadCountryOutlines, region: (id: string) => continentOf.get(id) ?? '' }

export const countryGames: GameDefinition[] = [
  ...regions.map(({ id, label, name, places, frame }) => ({
    id,
    title: `Countries of ${name}`,
    group: 'Geography',
    region: { family: 'Countries by name', label },
    noun: 'country',
    places,
    board: {
      kind: 'map' as const,
      load: () => loadCountriesMap(places, frame),
      globe: () => loadCountriesGlobe(places),
      outlines,
    },
  })),
  {
    id: 'world',
    title: 'Every country in the world',
    group: 'Geography',
    region: { family: 'Countries by name', label: 'World' },
    noun: 'country',
    places: countries,
    board: {
      kind: 'map',
      load: () => loadCountriesMap(countries, 'world'),
      globe: () => loadCountriesGlobe(countries, { world: true }),
      outlines,
    },
  },
]
