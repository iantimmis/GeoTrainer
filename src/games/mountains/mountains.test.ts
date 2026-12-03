import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import ranges from '../../data/mountains.json'
import { mountainGames } from '.'

const [game] = mountainGames

it('has an outline for every range and a name for every outline', () => {
  const drawn = new Set(ranges.features.map((f) => f.id))
  expect([...drawn].sort()).toEqual(game.places.map((p) => p.id).sort())
})

it('accepts common alternative names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'rockies')).toBe('rocky-mountains')
  expect(matchAnswer(index, 'himalaya')).toBe('himalayas')
  expect(matchAnswer(index, 'urals')).toBe('ural-mountains')
  expect(matchAnswer(index, 'elburz')).toBe('alborz')
})
