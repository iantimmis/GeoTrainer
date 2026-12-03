import { expect, it } from 'vitest'
import { choicesFor } from './choices'

const places = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id) => ({ id, name: id.toUpperCase() }))
const region = (id: string) => ('abcd'.includes(id) ? 'north' : 'south')

it('offers the answer and three distinct wrong options', () => {
  for (let i = 0; i < 20; i++) {
    const options = choicesFor('c', places, 4, region)
    expect(options).toHaveLength(4)
    expect(new Set(options.map((o) => o.id)).size).toBe(4)
    expect(options.map((o) => o.id)).toContain('c')
    // Wrong options come from the same region while it has enough.
    expect(options.every((o) => region(o.id) === 'north')).toBe(true)
  }
})

it('fills from the rest of the set when the region is small, and copes with tiny sets', () => {
  const options = choicesFor('e', places.slice(0, 5), 4, region)
  expect(options).toHaveLength(4)
  expect(choicesFor('a', places.slice(0, 2))).toHaveLength(2)
})
