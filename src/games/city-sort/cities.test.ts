import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { deal } from '../../game/sort'
import { citySortGames } from '.'
import { cities } from './cities'

const ids = new Set(countries.map((c) => c.id))

it('has real places with unique names and known countries', () => {
  expect(new Set(cities.map(([name]) => name)).size).toBe(cities.length)
  for (const [name, country, lat, lon] of cities) {
    expect(ids.has(country), name).toBe(true)
    expect(Math.abs(lat), name).toBeLessThanOrEqual(90)
    expect(Math.abs(lon), name).toBeLessThanOrEqual(180)
  }
})

it('always deals a full round of seven', () => {
  const board = citySortGames[0].board
  if (board.kind !== 'sort') throw new Error('not a sort game')
  for (let i = 0; i < 50; i++) expect(deal(board.items, board.count, board.minGap)).toHaveLength(7)
})
