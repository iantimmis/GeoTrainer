import { expect, it } from 'vitest'
import { describeLevel, rulesFor } from './modes'

it('gives Easy three tries a place and no clock', () => {
  expect(rulesFor('easy', 50)).toEqual({ triesPerPlace: 3, borders: true })
  expect(rulesFor('normal', 50).triesPerPlace).toBe(3)
  expect(rulesFor('hard', 50).triesPerPlace).toBe(1)
})

it('gives multiple choice one pick at every level', () => {
  for (const level of ['easy', 'normal', 'hard'] as const) {
    expect(rulesFor(level, 50, 'choice').triesPerPlace).toBe(1)
    expect(rulesFor(level, 50, 'outline').triesPerPlace).toBe(1)
    expect(describeLevel(level, 'choice')).toContain('1 try.')
  }
  expect(rulesFor('easy', 50, 'click').triesPerPlace).toBe(3)
})
