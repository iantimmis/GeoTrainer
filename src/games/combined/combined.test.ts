import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { combinedGames } from '.'
import { makePuzzles } from './puzzles'

const byId = new Map(countries.map((c) => [c.id, c]))

it('makes the same puzzles every time', () => {
  expect(makePuzzles()).toEqual(makePuzzles())
})

it('groups two to four countries that touch, with no repeats', () => {
  const puzzles = makePuzzles()
  expect(puzzles.length).toBeGreaterThan(100)
  expect(new Set(puzzles.map((p) => [...p].sort().join())).size).toBe(puzzles.length)
  for (const ids of puzzles) {
    expect(ids.length).toBeGreaterThanOrEqual(2)
    expect(ids.length).toBeLessThanOrEqual(4)
    // Each country after the first touches one already in the group.
    ids
      .slice(1)
      .forEach((id, i) => expect(ids.slice(0, i + 1).some((m) => byId.get(m)?.borders?.includes(id))).toBe(true))
  }
})

it('gives every puzzle its own game id', () => {
  expect(new Set(combinedGames.map((g) => g.id)).size).toBe(combinedGames.length)
})
