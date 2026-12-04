import { countries } from '../../data/countries'
import { normalize } from '../../game/normalize'
import type { GameDefinition, MapData, Place } from '../../game/types'
import { loadCountriesMap } from '../countries/map'
import { loadCountriesGlobe } from '../globe'
import { countryCurrency, currencyAliases, currencyNames } from './currencies'

const idOf = (code: string) => code.toLowerCase()
const unit = (name: string) => normalize(name.split(' ').at(-1)!)

/** How many currencies end in each unit word, so a bare "yen" counts but a bare "dollar" doesn't. */
const unitCount = new Map<string, number>()
for (const name of Object.values(currencyNames)) unitCount.set(unit(name), (unitCount.get(unit(name)) ?? 0) + 1)

export const currencyPlaces: Place[] = Object.entries(currencyNames)
  .sort(([, a], [, b]) => a.localeCompare(b))
  .map(([code, name]) => {
    const bare = name.split(' ').at(-1)!
    const aliases = [code, ...(currencyAliases[code] ?? [])]
    if (name.includes(' ') && unitCount.get(unit(name)) === 1) aliases.push(bare)
    return { id: idOf(code), name, aliases }
  })

/** The world map with each country's shape filed under its currency, so naming the euro fills in the eurozone. */
async function loadCurrencyMap(): Promise<MapData> {
  const map = await loadCountriesMap(countries, 'world')
  const relabel = (shapes: MapData['shapes']) =>
    shapes.map((s) => ({ ...s, id: countryCurrency[s.id] ? idOf(countryCurrency[s.id]) : s.id }))
  return {
    ...map,
    shapes: relabel(map.shapes),
    insets: map.insets?.map((inset) => ({ ...inset, shapes: relabel(inset.shapes) })),
  }
}

export const currencyGames: GameDefinition[] = [
  {
    id: 'currencies',
    title: 'Countries by currency',
    group: 'Geography',
    noun: 'currency',
    places: currencyPlaces,
    board: {
      kind: 'map',
      load: loadCurrencyMap,
      globe: () =>
        loadCountriesGlobe(countries, {
          world: true,
          idFor: (id) => (countryCurrency[id] ? idOf(countryCurrency[id]) : id),
        }),
    },
  },
]
