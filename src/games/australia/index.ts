import { geoConicEqualArea } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import type { GameDefinition, Place } from '../../game/types'
import { loadRegionMap } from '../regionMap'

const AUSTRALIA = '036'

export const australiaPlaces: Place[] = [
  { id: 'western-australia', name: 'Western Australia', aliases: ['WA'] },
  { id: 'northern-territory', name: 'Northern Territory', aliases: ['NT'] },
  { id: 'south-australia', name: 'South Australia', aliases: ['SA'] },
  { id: 'queensland', name: 'Queensland', aliases: ['QLD'] },
  { id: 'new-south-wales', name: 'New South Wales', aliases: ['NSW'] },
  { id: 'victoria', name: 'Victoria', aliases: ['VIC'] },
  { id: 'tasmania', name: 'Tasmania', aliases: ['TAS'] },
  { id: 'australian-capital-territory', name: 'Australian Capital Territory', aliases: ['ACT', 'Canberra'] },
]

export const australiaGames: GameDefinition[] = [
  {
    id: 'australia',
    title: 'Australian states and territories',
    group: 'Geography',
    noun: 'state or territory',
    places: australiaPlaces,
    board: {
      kind: 'map',
      load: async () => {
        const { default: regions } = await import('../../data/regions-au.json')
        const projection = geoConicEqualArea().parallels([-18, -36]).rotate([-134, 0])
        return loadRegionMap(regions as unknown as FeatureCollection, projection, AUSTRALIA)
      },
    },
  },
]
