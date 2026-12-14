import { expect, it } from 'vitest'
import { dealPuzzles, isRight } from './puzzles'
import type { Puzzle } from './types'

const p = (answers: string[]): Puzzle => ({ id: 'p', prompt: '', answers, why: '' })

it('reads answers loosely: units, spaces and "x =" are ignored', () => {
  expect(isRight(p(['70']), '70°')).toBe(true)
  expect(isRight(p(['70']), ' x = 70 ')).toBe(true)
  expect(isRight(p(['40']), '40 cm')).toBe(true)
  expect(isRight(p(['0.75']), '3/4')).toBe(true)
  expect(isRight(p(['70']), '71')).toBe(false)
  expect(isRight(p(['70']), '')).toBe(false)
})

it('deals a round with no repeats', () => {
  const bank = Array.from({ length: 20 }, (_, i) => ({ ...p(['1']), id: `p${i}` }))
  const round = dealPuzzles(bank, 10)
  expect(new Set(round.map((q) => q.id)).size).toBe(10)
})
