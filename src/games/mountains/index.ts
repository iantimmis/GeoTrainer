import type { FeatureCollection } from 'geojson'
import type { GameDefinition, Place } from '../../game/types'
import { loadOverlayGlobe } from '../globe'
import { loadWorldOverlay } from '../worldOverlay'

/** The world's best-known mountain ranges, outlined by Natural Earth. */
const rangeNames: Place[] = [
  { id: 'rocky-mountains', name: 'Rocky Mountains', aliases: ['Rockies'] },
  { id: 'appalachian-mountains', name: 'Appalachian Mountains', aliases: ['Appalachians'] },
  { id: 'alaska-range', name: 'Alaska Range' },
  { id: 'brooks-range', name: 'Brooks Range' },
  { id: 'coast-mountains', name: 'Coast Mountains' },
  { id: 'cascade-range', name: 'Cascade Range', aliases: ['Cascades', 'Cascade Mountains'] },
  { id: 'sierra-nevada', name: 'Sierra Nevada' },
  { id: 'mackenzie-mountains', name: 'Mackenzie Mountains' },
  { id: 'sierra-madre-occidental', name: 'Sierra Madre Occidental' },
  { id: 'sierra-madre-oriental', name: 'Sierra Madre Oriental' },
  { id: 'andes', name: 'Andes', aliases: ['Andes Mountains', 'Andean Mountains'] },
  { id: 'guiana-highlands', name: 'Guiana Highlands' },

  { id: 'alps', name: 'Alps', aliases: ['Alps Mountains', 'The Alps'] },
  { id: 'pyrenees', name: 'Pyrenees', aliases: ['Pyrénées'] },
  { id: 'cantabrian-mountains', name: 'Cantabrian Mountains' },
  { id: 'apennines', name: 'Apennines', aliases: ['Apennine Mountains', 'Appennini'] },
  { id: 'dinaric-alps', name: 'Dinaric Alps', aliases: ['Dinarides'] },
  { id: 'balkan-mountains', name: 'Balkan Mountains', aliases: ['Stara Planina'] },
  { id: 'carpathian-mountains', name: 'Carpathian Mountains', aliases: ['Carpathians'] },
  { id: 'scandinavian-mountains', name: 'Scandinavian Mountains', aliases: ['Scandes', 'Kjølen', 'Kjolen'] },
  { id: 'ural-mountains', name: 'Ural Mountains', aliases: ['Urals'] },
  { id: 'caucasus', name: 'Caucasus Mountains', aliases: ['Caucasus'] },

  { id: 'atlas-mountains', name: 'Atlas Mountains', aliases: ['Atlas'] },
  { id: 'ahaggar-mountains', name: 'Ahaggar Mountains', aliases: ['Hoggar', 'Hoggar Mountains', 'Ahaggar'] },
  { id: 'tibesti-mountains', name: 'Tibesti Mountains', aliases: ['Tibesti'] },
  { id: 'ethiopian-highlands', name: 'Ethiopian Highlands' },
  { id: 'drakensberg', name: 'Drakensberg', aliases: ['Drakensberg Mountains'] },

  { id: 'pontic-mountains', name: 'Pontic Mountains' },
  { id: 'zagros-mountains', name: 'Zagros Mountains', aliases: ['Zagros'] },
  { id: 'alborz', name: 'Alborz', aliases: ['Elburz', 'Elburz Mountains', 'Alborz Mountains'] },
  { id: 'hindu-kush', name: 'Hindu Kush' },
  { id: 'pamirs', name: 'Pamirs', aliases: ['Pamir', 'Pamir Mountains'] },
  { id: 'karakoram', name: 'Karakoram', aliases: ['Karakorum'] },
  { id: 'himalayas', name: 'Himalayas', aliases: ['Himalaya', 'Himalayan Mountains'] },
  { id: 'western-ghats', name: 'Western Ghats' },
  { id: 'eastern-ghats', name: 'Eastern Ghats' },
  { id: 'arakan-mountains', name: 'Arakan Mountains', aliases: ['Arakan Yoma', 'Rakhine Mountains'] },
  { id: 'annamite-range', name: 'Annamite Range', aliases: ['Annamites', 'Truong Son'] },
  { id: 'tian-shan', name: 'Tian Shan', aliases: ['Tien Shan'] },
  { id: 'kunlun-mountains', name: 'Kunlun Mountains', aliases: ['Kunlun'] },
  { id: 'qinling-mountains', name: 'Qinling Mountains', aliases: ['Qinling'] },
  { id: 'altai-mountains', name: 'Altai Mountains', aliases: ['Altai', 'Altay'] },
  { id: 'greater-khingan', name: 'Greater Khingan', aliases: ['Greater Khingan Range', 'Da Hinggan'] },
  { id: 'stanovoy-range', name: 'Stanovoy Range' },
  { id: 'verkhoyansk-range', name: 'Verkhoyansk Range' },

  { id: 'great-dividing-range', name: 'Great Dividing Range', aliases: ['Eastern Highlands'] },
  { id: 'new-guinea-highlands', name: 'New Guinea Highlands' },
  { id: 'southern-alps', name: 'Southern Alps' },
  { id: 'transantarctic-mountains', name: 'Transantarctic Mountains' },
]

export const mountainGames: GameDefinition[] = [
  {
    id: 'mountains',
    title: 'Mountain ranges of the world',
    group: 'Geography',
    noun: 'range',
    places: rangeNames,
    board: {
      kind: 'map',
      load: async () => {
        const { default: ranges } = await import('../../data/mountains.json')
        return loadWorldOverlay(ranges as unknown as FeatureCollection, { bright: true })
      },
      globe: async () => {
        const { default: ranges } = await import('../../data/mountains.json')
        return loadOverlayGlobe(ranges as unknown as FeatureCollection, { bright: true })
      },
    },
  },
]
