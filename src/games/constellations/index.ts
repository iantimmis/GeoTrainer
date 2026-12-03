import { geoNaturalEarth1, geoPath } from 'd3-geo'
import type { MultiPolygon, Position } from 'geojson'
import names from '../../data/constellation-names.json'
import type { GameDefinition, MapData, Place } from '../../game/types'

interface Constellation {
  id: string
  name: string
  /** 1 brightest and best known, 3 faintest. */
  rank: number
  bounds: Position[][][]
  lines: Position[][]
}

const WIDTH = 975
const HEIGHT = 500
const PAD = 16

/** English names that also count. */
const aliases: Record<string, string[]> = {
  'Ursa Major': ['Great Bear'],
  'Ursa Minor': ['Little Bear', 'Little Dipper'],
  'Canis Major': ['Great Dog', 'Big Dog'],
  'Canis Minor': ['Little Dog', 'Lesser Dog'],
  Leo: ['Lion'],
  Scorpius: ['Scorpio', 'Scorpion'],
  Sagittarius: ['Archer'],
  Gemini: ['Twins'],
  Taurus: ['Bull'],
  Aries: ['Ram'],
  Pisces: ['Fishes', 'Fish'],
  Aquarius: ['Water Bearer'],
  Capricornus: ['Capricorn', 'Sea Goat'],
  Libra: ['Scales'],
  Virgo: ['Virgin', 'Maiden'],
  Cancer: ['Crab'],
  Cygnus: ['Swan', 'Northern Cross'],
  Lyra: ['Lyre'],
  Aquila: ['Eagle'],
  Crux: ['Southern Cross'],
  Draco: ['Dragon'],
  Boötes: ['Bootes', 'Herdsman'],
  'Corona Borealis': ['Northern Crown'],
  'Corona Australis': ['Southern Crown'],
  Hercules: ['Heracles'],
  Delphinus: ['Dolphin'],
  Lepus: ['Hare'],
  Columba: ['Dove'],
  Monoceros: ['Unicorn'],
  Phoenix: [],
  Pavo: ['Peacock'],
  Corvus: ['Crow'],
  Crater: ['Cup'],
  Sagitta: ['Arrow'],
  Vulpecula: ['Fox'],
  Lupus: ['Wolf'],
  Carina: ['Keel'],
  Puppis: ['Stern'],
  Vela: ['Sails'],
  Cetus: ['Whale', 'Sea Monster'],
  Eridanus: ['River'],
  Hydra: ['Water Snake'],
  Serpens: ['Serpent', 'Snake'],
  Ophiuchus: ['Serpent Bearer'],
  Auriga: ['Charioteer'],
  Perseus: [],
  Triangulum: ['Triangle'],
  'Triangulum Australe': ['Southern Triangle'],
  'Piscis Austrinus': ['Southern Fish'],
  'Canes Venatici': ['Hunting Dogs'],
  Camelopardalis: ['Giraffe'],
  'Coma Berenices': ["Berenice's Hair"],
}

async function loadAll(): Promise<Constellation[]> {
  const { default: data } = await import('../../data/constellations.json')
  return data as unknown as Constellation[]
}

/**
 * The whole sky on one map, mirrored east to west so it looks as it does
 * from the ground. The set's constellations are findable regions with their
 * stick figures drawn on top; the rest of the sky is context.
 */
async function loadSky(inSet: (c: Constellation) => boolean): Promise<MapData> {
  const all = await loadAll()
  const projection = geoNaturalEarth1()
    .reflectX(true)
    .fitExtent(
      [
        [PAD, PAD],
        [WIDTH - PAD, HEIGHT - PAD],
      ],
      { type: 'Sphere' },
    )
  const path = geoPath(projection)
  const shapes: MapData['shapes'] = []
  let context = ''
  let lines = ''
  for (const c of all) {
    const region: MultiPolygon = { type: 'MultiPolygon', coordinates: c.bounds }
    const d = path(region) ?? ''
    if (inSet(c)) {
      shapes.push({ id: c.id, d })
      lines += path({ type: 'MultiLineString', coordinates: c.lines }) ?? ''
    } else context += d
  }
  return { width: WIDTH, height: HEIGHT, shapes, context, lines }
}

const placeOf = (c: { id: string; name: string }): Place => ({
  id: c.id,
  name: c.name,
  aliases: aliases[c.name]?.length ? aliases[c.name] : undefined,
})

const famous = (c: { rank: number }) => c.rank <= 2

export const constellationGames: GameDefinition[] = [
  {
    id: 'constellations',
    title: 'Famous constellations',
    group: 'Science',
    noun: 'constellation',
    places: names.filter(famous).map(placeOf),
    board: { kind: 'map', load: () => loadSky(famous) },
  },
  {
    id: 'constellations-all',
    title: 'All 88 constellations',
    group: 'Science',
    noun: 'constellation',
    places: names.map(placeOf),
    board: { kind: 'map', load: () => loadSky(() => true) },
  },
]
