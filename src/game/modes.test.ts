import { expect, it } from 'vitest'
import { rulesFor } from './modes'

it('gives Easy three tries a place and no clock', () => {
  expect(rulesFor('easy', 50)).toEqual({ triesPerPlace: 3, borders: true })
  expect(rulesFor('normal', 50).triesPerPlace).toBe(3)
  expect(rulesFor('hard', 50).triesPerPlace).toBe(1)
})
