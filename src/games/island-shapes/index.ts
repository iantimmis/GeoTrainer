import { countries } from '../../data/countries'
import shapes from '../../data/island-shapes.json'
import type { GameDefinition } from '../../game/types'

const drawings = shapes as Record<string, { w: number; h: number; d: string }>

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
const islands = countries.filter((c) => drawings[c.id])

export const islandShapeGames: GameDefinition[] = [
  {
    id: 'island-shapes',
    title: 'Island countries by shape',
    group: 'Geography',
    noun: 'country',
    places: islands,
    board: { kind: 'flags', item: 'shape', flagUrl: shapeUrl, region: (id) => continentOf.get(id) ?? '' },
  },
]
