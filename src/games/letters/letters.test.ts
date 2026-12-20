import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { goalOf } from '../../game/types'
import { letterGames } from '.'

it('covers every country exactly once, by first letter', () => {
  expect(letterGames.flatMap((g) => g.places.map((p) => p.id)).sort()).toEqual(countries.map((c) => c.id).sort())
})

it('asks for five where a letter has five, and all of them where it has fewer', () => {
  const by = (l: string) => letterGames.find((g) => g.region?.label === l)!
  expect(goalOf(by('B'))).toBe(5)
  expect(goalOf(by('Q'))).toBe(1)
  expect(goalOf(by('F'))).toBe(3)
  expect(by('B').region?.phrase).toBe('5 countries starting with B')
  expect(by('Q').region?.phrase).toBe('the country starting with Q')
})

it('files accented names under the plain letter', () => {
  const c = letterGames.find((g) => g.region?.label === 'C')!
  expect(c.places.length).toBeGreaterThan(10)
  expect(letterGames.some((g) => /[^A-Z]/.test(g.region!.label))).toBe(false)
})
