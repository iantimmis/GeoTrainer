import { countries } from '../../data/countries'
import type { Continent } from '../../data/types'
import type { GameDefinition } from '../../game/types'

type Pixels = Record<string, { w: number; h: number; rows: string[] }>

/** The grids load when a pixel game opens, not with the home page. */
let grids: Pixels = {}
let loading: Promise<void> | undefined
export function loadPixels(): Promise<void> {
  loading ??= import('../../data/pixel-outlines.json').then(({ default: data }) => {
    grids = data as Pixels
  })
  return loading
}

/** Countries too scattered to draw in pixels; every other country has a grid (a test checks this). */
export const NO_PIXELS = ['KIR', 'MHL', 'TUV']

/** One colour, bright enough to read on the dark board, like the blocky maps of old games. */
const INK = '#5b8cff'

/** A country's pixels as an SVG picture: one rectangle per run of land in each row. */
export function pixelSvg(id: string): string {
  const grid = grids[id]
  if (!grid) return ''
  const rects: string[] = []
  grid.rows.forEach((row, y) => {
    for (const m of row.matchAll(/1+/g)) rects.push(`<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1"/>`)
  })
  const size = Math.max(grid.w, grid.h)
  // A square frame, so every country sits at the same scale as its own longest side.
  const x = (grid.w - size) / 2 - 1
  const y = (grid.h - size) / 2 - 1
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${size + 2} ${size + 2}" shape-rendering="crispEdges" fill="${INK}">${rects.join('')}</svg>`
}

const urls = new Map<string, string>()
const pixelUrl = (id: string) => {
  if (!urls.has(id)) urls.set(id, `data:image/svg+xml,${encodeURIComponent(pixelSvg(id))}`)
  return urls.get(id)!
}

const continentOf = new Map(countries.map((c) => [c.id, c.continent]))
const board = {
  kind: 'flags' as const,
  item: 'outline',
  flagUrl: pixelUrl,
  ready: loadPixels,
  region: (id: string) => continentOf.get(id) ?? '',
}

/** Countries with a readable pixel outline; scattered atolls (Tuvalu, Kiribati) have none. */
const drawn = countries.filter((c) => !NO_PIXELS.includes(c.id))

const continents: { id: string; continent: Continent; label: string }[] = [
  { id: 'africa', continent: 'Africa', label: 'Africa' },
  { id: 'europe', continent: 'Europe', label: 'Europe' },
  { id: 'asia', continent: 'Asia', label: 'Asia' },
  { id: 'north-america', continent: 'North America', label: 'N. America' },
  { id: 'south-america', continent: 'South America', label: 'S. America' },
  { id: 'oceania', continent: 'Oceania', label: 'Oceania' },
]

export const pixelOutlineGames: GameDefinition[] = [
  ...continents.map(({ id, continent, label }) => ({
    id: `pixels-${id}`,
    title: `Pixelated outlines of ${continent}`,
    group: 'Geography',
    region: { family: 'Pixelated outlines', label },
    noun: 'country',
    places: drawn.filter((c) => c.continent === continent),
    board,
  })),
  {
    id: 'pixels-world',
    title: 'Every pixelated outline',
    group: 'Geography',
    region: { family: 'Pixelated outlines', label: 'World' },
    noun: 'country',
    places: drawn,
    board,
  },
]
