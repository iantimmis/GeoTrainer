import { geoConicConformal } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import type { GameDefinition, Place } from '../../game/types'
import { loadRegionMap } from '../regionMap'

const CANADA = '124'

export const canadaPlaces: Place[] = [
  { id: 'british-columbia', name: 'British Columbia', aliases: ['BC'] },
  { id: 'alberta', name: 'Alberta' },
  { id: 'saskatchewan', name: 'Saskatchewan' },
  { id: 'manitoba', name: 'Manitoba' },
  { id: 'ontario', name: 'Ontario' },
  { id: 'quebec', name: 'Quebec', aliases: ['Québec'] },
  { id: 'new-brunswick', name: 'New Brunswick' },
  { id: 'nova-scotia', name: 'Nova Scotia' },
  { id: 'prince-edward-island', name: 'Prince Edward Island', aliases: ['PEI'] },
  { id: 'newfoundland-and-labrador', name: 'Newfoundland and Labrador', aliases: ['Newfoundland'] },
  { id: 'yukon', name: 'Yukon', aliases: ['Yukon Territory'] },
  { id: 'northwest-territories', name: 'Northwest Territories', aliases: ['NWT'] },
  { id: 'nunavut', name: 'Nunavut' },
]

export const canadaGames: GameDefinition[] = [
  {
    id: 'canada',
    title: 'Canadian provinces and territories',
    group: 'Geography',
    noun: 'province or territory',
    places: canadaPlaces,
    board: {
      kind: 'map',
      load: async () => {
        const { default: regions } = await import('../../data/regions-ca.json')
        const projection = geoConicConformal().parallels([49, 77]).rotate([96, 0])
        return loadRegionMap(regions as unknown as FeatureCollection, projection, CANADA)
      },
    },
  },
]
