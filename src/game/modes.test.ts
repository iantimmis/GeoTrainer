import { expect, it } from 'vitest'
import { describeLevel, modesFor, rulesFor } from './modes'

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

it('offers No map only for countries, and says nothing about tries when typing', () => {
  expect(modesFor({ kind: 'map', outlines: {} })).toContain('recall')
  expect(modesFor({ kind: 'map' })).not.toContain('recall')
  expect(describeLevel('easy', 'recall')).toBe('No time limit.')
  expect(describeLevel('hard', 'recall')).toBe('4 seconds a place.')
})

it('offers Blank map for countries as a typed mode', () => {
  expect(modesFor({ kind: 'map', outlines: {} })).toContain('blank')
  expect(modesFor({ kind: 'map' })).not.toContain('blank')
  expect(describeLevel('easy', 'blank')).toBe('No time limit.')
})

it('describes what a picture gallery shows on each level', () => {
  expect(describeLevel('easy', 'type', true)).toBe('No time limit. Pictures shown.')
  expect(describeLevel('normal', 'click', true)).toBe('8 seconds a place. 3 tries each. Silhouettes only.')
  expect(describeLevel('hard', 'type', true)).toBe('4 seconds a place. No pictures.')
  expect(describeLevel('normal', 'type', 'photos')).toBe('8 seconds a place. Pictures shown.')
})
