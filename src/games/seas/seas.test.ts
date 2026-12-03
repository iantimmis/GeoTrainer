import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import seas from '../../data/seas.json'
import { seaGames } from '.'

const [game] = seaGames

it('has an outline for every sea and a name for every outline', () => {
  const drawn = new Set(seas.features.map((f) => f.id))
  expect([...drawn].sort()).toEqual(game.places.map((p) => p.id).sort())
})

it('accepts common alternative names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'pacific')).toBe('pacific')
  expect(matchAnswer(index, 'sea of cortez')).toBe('gulf-of-california')
  expect(matchAnswer(index, 'east sea')).toBe('sea-of-japan')
  expect(matchAnswer(index, 'arabian gulf')).toBe('persian-gulf')
  expect(matchAnswer(index, 'gulf of america')).toBe('gulf-of-mexico')
})
