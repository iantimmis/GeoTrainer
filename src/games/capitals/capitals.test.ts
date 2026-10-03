import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { capitalGames } from '.'

it('gives every game a full, unambiguous set of capitals', () => {
  for (const game of capitalGames) {
    expect(game.places.every((p) => p.name)).toBe(true)
    expect(() => buildAnswerIndex(game.places)).not.toThrow()
  }
})

it('accepts alternative capitals and spellings', () => {
  const world = buildAnswerIndex(capitalGames.find((g) => g.id === 'capitals-world')!.places)
  expect(matchAnswer(world, 'bogota')).toBe('COL')
  expect(matchAnswer(world, 'la paz')).toBe('BOL')
  expect(matchAnswer(world, 'cape town')).toBe('ZAF')
  expect(matchAnswer(world, 'kiev')).toBe('UKR')
  const us = buildAnswerIndex(capitalGames.find((g) => g.id === 'us-capitals')!.places)
  expect(matchAnswer(us, 'st paul')).toBe('27')
})
