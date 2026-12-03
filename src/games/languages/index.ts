import { countries } from '../../data/countries'
import type { GameDefinition, MapData } from '../../game/types'
import { loadCountriesMap } from '../countries/map'
import { loadCountriesGlobe } from '../globe'
import { languageAliases, mainLanguage } from './languages'

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-')
const languageNames = [...new Set(Object.values(mainLanguage))].sort()

/** The world map with each country's shape filed under its main language, so naming Spanish fills in every Spanish-speaking country. */
async function loadLanguageMap(): Promise<MapData> {
  const map = await loadCountriesMap(countries, 'world')
  const relabel = (shapes: MapData['shapes']) => shapes.map((s) => ({ ...s, id: slug(mainLanguage[s.id] ?? s.id) }))
  return {
    ...map,
    shapes: relabel(map.shapes),
    insets: map.insets?.map((inset) => ({ ...inset, shapes: relabel(inset.shapes) })),
  }
}

export const languageGames: GameDefinition[] = [
  {
    id: 'languages',
    title: 'World languages by country',
    group: 'Geography',
    noun: 'language',
    places: languageNames.map((name) => ({
      id: slug(name),
      name,
      aliases: languageAliases[name]?.length ? languageAliases[name] : undefined,
    })),
    board: {
      kind: 'map',
      load: loadLanguageMap,
      globe: () => loadCountriesGlobe(countries, { world: true, idFor: (id) => slug(mainLanguage[id] ?? id) }),
    },
  },
]
