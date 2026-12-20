import { countries } from '../../data/countries'
import type { GameDefinition } from '../../game/types'

type Shapes = Record<string, { w: number; h: number; d: string }>

/** The shapes load when the game opens, not with the home page. */
let drawings: Shapes = {}
let loading: Promise<void> | undefined
export function loadIslandShapes(): Promise<void> {
  loading ??= import('../../data/island-shapes.json').then(({ default: data }) => {
    drawings = data as Shapes
  })
  return loading
}

/** The island countries with a drawn shape (a test checks this matches the data). */
export const ISLANDS = [
  'ATG',
  'BHS',
  'BHR',
  'BRB',
  'CPV',
  'COM',
  'CUB',
  'CYP',
  'DMA',
  'DOM',
  'FJI',
  'GRD',
  'HTI',
  'ISL',
  'IDN',
  'IRL',
  'JAM',
  'JPN',
  'MDG',
  'MDV',
  'MLT',
  'MUS',
  'FSM',
  'NRU',
  'NZL',
  'PLW',
  'PNG',
  'PHL',
  'KNA',
  'LCA',
  'VCT',
  'WSM',
  'STP',
  'SGP',
  'SLB',
  'LKA',
  'TWN',
  'TLS',
  'TTO',
  'GBR',
  'VUT',
]

const INK = '#5b8cff'

/** An island country's shape as an SVG picture, centred in a square with a little room around it. */
export function islandSvg(id: string): string {
  const shape = drawings[id]
  if (!shape) return ''
  const size = Math.max(shape.w, shape.h)
  const pad = size * 0.06
  const x = (shape.w - size) / 2 - pad
  const y = (shape.h - size) / 2 - pad
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${size + pad * 2} ${size + pad * 2}" fill="${INK}"><path d="${shape.d}"/></svg>`
}

const urls = new Map<string, string>()
const shapeUrl = (id: string) => {
  if (!urls.has(id)) urls.set(id, `data:image/svg+xml,${encodeURIComponent(islandSvg(id))}`)
  return urls.get(id)!
}

const continentOf = new Map(countries.map((c) => [c.id, c.continent]))

/** Island countries whose shape can be told apart; scattered ones (Kiribati, Seychelles) are left out. */
const islands = countries.filter((c) => ISLANDS.includes(c.id))

export const islandShapeGames: GameDefinition[] = [
  {
    id: 'island-shapes',
    title: 'Island countries by shape',
    group: 'Geography',
    noun: 'country',
    places: islands,
    board: {
      kind: 'flags',
      item: 'shape',
      flagUrl: shapeUrl,
      ready: loadIslandShapes,
      region: (id) => continentOf.get(id) ?? '',
    },
  },
]
