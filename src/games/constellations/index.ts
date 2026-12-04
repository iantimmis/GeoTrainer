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

/** A star's colour from its B-V index: hot blue-white through white to cool orange. */
function tint(bv: number): string {
  if (bv < 0) return '#cbdcff'
  if (bv < 0.3) return '#e4ecff'
  if (bv < 0.6) return '#fbf8ff'
  if (bv < 1) return '#fff1d8'
  if (bv < 1.4) return '#ffdcb0'
  return '#ffc490'
}

/** Brighter stars (lower magnitude) are drawn bigger. */
const radiusFor = (mag: number) => Math.round(Math.max(0.5, 2.4 - mag * 0.36) * 4) / 4

async function loadAll(): Promise<Constellation[]> {
  const { default: data } = await import('../../data/constellations.json')
  return data as unknown as Constellation[]
}

/**
 * The whole sky on one map, mirrored east to west so it looks as it does
 * from the ground: real stars down to magnitude 5.4, the set's constellations
 * as findable regions with their stick figures over the stars, and the rest
 * of the sky as context.
 */
async function loadSky(inSet: (c: Constellation) => boolean): Promise<MapData> {
  const [all, { default: catalog }] = await Promise.all([loadAll(), import('../../data/stars.json')])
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
  const figures: { id: string; d: string }[] = []
  let context = ''
  for (const c of all) {
    const region: MultiPolygon = { type: 'MultiPolygon', coordinates: c.bounds }
    const d = path(region) ?? ''
    if (inSet(c)) {
      shapes.push({ id: c.id, d })
      figures.push({ id: c.id, d: path({ type: 'MultiLineString', coordinates: c.lines }) ?? '' })
    } else context += d
  }
  const batches = new Map<string, { r: number; color: string; d: string }>()
  for (const [lon, lat, mag, bv] of catalog as [number, number, number, number][]) {
    const at = projection([lon, lat])
    if (!at) continue
    const r = radiusFor(mag)
    const color = tint(bv)
    const key = `${r} ${color}`
    const batch = batches.get(key) ?? batches.set(key, { r, color, d: '' }).get(key)!
    batch.d += `M${at[0].toFixed(1)} ${at[1].toFixed(1)}h0`
  }
  const stars = [...batches.values()].sort((a, b) => a.r - b.r)
  const outline = path({ type: 'Sphere' }) ?? ''
  return { width: WIDTH, height: HEIGHT, shapes, context, sky: { outline, stars, figures } }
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
