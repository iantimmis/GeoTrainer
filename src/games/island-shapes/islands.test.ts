import { beforeAll, expect, it } from 'vitest'
import shapes from '../../data/island-shapes.json'
import { ISLANDS, islandShapeGames, islandSvg, loadIslandShapes } from '.'

beforeAll(loadIslandShapes)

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

it('lists exactly the island countries the data draws', () => {
  expect([...ISLANDS].sort()).toEqual(Object.keys(drawings).sort())
})

it('asks for every drawn island country', () => {
  expect(islandShapeGames[0].places.map((p) => p.id).sort()).toEqual(Object.keys(drawings).sort())
})
