import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import pixels from '../../data/pixel-outlines.json'
import { pixelOutlineGames, pixelSvg } from '.'

const grids = pixels as Record<string, { w: number; h: number; rows: string[] }>

it('draws almost every country, each grid the size it says', () => {
  expect(Object.keys(grids).length).toBeGreaterThan(185)
  for (const [id, { w, h, rows }] of Object.entries(grids)) {
    expect(rows, id).toHaveLength(h)
    for (const row of rows) expect(row, id).toMatch(new RegExp(`^[01]{${w}}$`))
  }
})

it('turns a grid into an SVG of runs of pixels', () => {
  const svg = pixelSvg('ISL')
  expect(svg).toMatch(/^<svg[^>]*viewBox=/)
  expect(svg.match(/<rect/g)?.length).toBeGreaterThan(5)
  expect(pixelSvg('nowhere')).toBe('')
})

it('asks only for countries that have an outline', () => {
  const world = pixelOutlineGames.find((g) => g.id === 'pixels-world')!
  expect(world.places.every((p) => grids[p.id])).toBe(true)
  expect(world.places.length).toBe(countries.filter((c) => grids[c.id]).length)
})
