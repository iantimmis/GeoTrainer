import { countries } from '../../data/countries'
import type { GameDefinition } from '../../game/types'
import { loadBordersMap } from './map'

const byId = new Map(countries.map((c) => [c.id, c]))

/**
 * One game per country with a land border: the country is shown, and you name
 * every country it touches. They fill in as you name them, or with no map at all.
 */
export const borderGames: GameDefinition[] = countries
  .filter((c) => c.borders?.length)
  .map((c) => ({
    id: `borders-${c.id.toLowerCase()}`,
    title: `Countries bordering ${c.name}`,
    group: 'Geography',
    region: {
      family: 'Bordering countries',
      label: c.name,
      unit: 'country',
      phrase: `the borders of ${c.name}`,
      tour: true,
    },
    noun: 'country',
    places: c.borders!.map((id) => byId.get(id)!),
    board: { kind: 'map', load: () => loadBordersMap(c), modes: ['blank', 'type', 'click', 'recall'] },
  }))
