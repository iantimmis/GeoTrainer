import { geoConicConformal } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import type { GameDefinition, Place } from '../../game/types'
import { loadRegionMap } from '../regionMap'

const MEXICO = '484'

export const mexicoPlaces: Place[] = [
  { id: 'aguascalientes', name: 'Aguascalientes' },
  { id: 'baja-california', name: 'Baja California' },
  { id: 'baja-california-sur', name: 'Baja California Sur' },
  { id: 'campeche', name: 'Campeche' },
  { id: 'chiapas', name: 'Chiapas' },
  { id: 'chihuahua', name: 'Chihuahua' },
  { id: 'coahuila', name: 'Coahuila', aliases: ['Coahuila de Zaragoza'] },
  { id: 'colima', name: 'Colima' },
  { id: 'durango', name: 'Durango' },
  { id: 'guanajuato', name: 'Guanajuato' },
  { id: 'guerrero', name: 'Guerrero' },
  { id: 'hidalgo', name: 'Hidalgo' },
  { id: 'jalisco', name: 'Jalisco' },
  { id: 'mexico', name: 'State of Mexico', aliases: ['México', 'Mexico', 'Estado de México', 'Edomex'] },
  { id: 'mexico-city', name: 'Mexico City', aliases: ['CDMX', 'Ciudad de México', 'Distrito Federal', 'DF'] },
  { id: 'michoacan', name: 'Michoacán', aliases: ['Michoacan'] },
  { id: 'morelos', name: 'Morelos' },
  { id: 'nayarit', name: 'Nayarit' },
  { id: 'nuevo-leon', name: 'Nuevo León', aliases: ['Nuevo Leon'] },
  { id: 'oaxaca', name: 'Oaxaca' },
  { id: 'puebla', name: 'Puebla' },
  { id: 'queretaro', name: 'Querétaro', aliases: ['Queretaro'] },
  { id: 'quintana-roo', name: 'Quintana Roo' },
  { id: 'san-luis-potosi', name: 'San Luis Potosí', aliases: ['San Luis Potosi'] },
  { id: 'sinaloa', name: 'Sinaloa' },
  { id: 'sonora', name: 'Sonora' },
  { id: 'tabasco', name: 'Tabasco' },
  { id: 'tamaulipas', name: 'Tamaulipas' },
  { id: 'tlaxcala', name: 'Tlaxcala' },
  { id: 'veracruz', name: 'Veracruz' },
  { id: 'yucatan', name: 'Yucatán', aliases: ['Yucatan'] },
  { id: 'zacatecas', name: 'Zacatecas' },
]

export const mexicoGames: GameDefinition[] = [
  {
    id: 'mexico',
    title: 'Mexican states',
    group: 'Geography',
    noun: 'state',
    places: mexicoPlaces,
    board: {
      kind: 'map',
      load: async () => {
        const { default: regions } = await import('../../data/regions-mx.json')
        const projection = geoConicConformal().parallels([17.5, 29.5]).rotate([102, 0])
        return loadRegionMap(regions as unknown as FeatureCollection, projection, MEXICO)
      },
    },
  },
]
