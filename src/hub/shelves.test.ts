import { expect, it } from 'vitest'
import { games } from '../games'
import { SUB_SHELVES, subShelves } from './shelves'

const keys = new Set(games.map((g) => g.region?.family ?? g.id))

it('only names hub rows that exist', () => {
  for (const shelf of SUB_SHELVES.Geography) for (const key of shelf.keys) expect(keys.has(key), key).toBe(true)
})

it('puts every Geography row on a named shelf', () => {
  const geography = [...new Set(games.filter((g) => g.group === 'Geography').map((g) => g.region?.family ?? g.id))]
  const shelves = subShelves('Geography', geography, (k) => k)
  expect(shelves.some((s) => s.name === 'More')).toBe(false)
  expect(shelves.flatMap((s) => s.rows).sort()).toEqual(geography.sort())
})

it('leaves other genres as one shelf', () => {
  expect(subShelves('Science', ['a', 'b'], (k) => k)).toEqual([{ rows: ['a', 'b'] }])
})
