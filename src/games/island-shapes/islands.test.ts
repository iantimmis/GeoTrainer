import { expect, it } from 'vitest'
import shapes from '../../data/island-shapes.json'
import { islandShapeGames, islandSvg } from '.'

const drawings = shapes as Record<string, { w: number; h: number; d: string }>

it('draws the island countries people know', () => {
  for (const id of ['JPN', 'GBR', 'ISL', 'MDG', 'NZL', 'CUB', 'COM', 'PHL', 'IDN'])
    expect(drawings[id], id).toBeDefined()
  expect(drawings.AUS).toBeUndefined()
})

it('turns a shape into an SVG picture', () => {
  expect(islandSvg('JPN')).toMatch(/^<svg[^>]*viewBox="[^"]+"[^>]*><path d="M/)
  expect(islandSvg('FRA')).toBe('')
})

it('asks for every drawn island country', () => {
  expect(islandShapeGames[0].places.map((p) => p.id).sort()).toEqual(Object.keys(drawings).sort())
})
