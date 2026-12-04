import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { teethGames } from '.'
import { teeth } from './mouth'

const [game] = teethGames

it('draws every kind of tooth in all four quarters', () => {
  expect(Object.keys(teeth).sort()).toEqual(game.places.map((p) => p.id).sort())
  for (const d of Object.values(teeth)) {
    expect(d).not.toMatch(/NaN|undefined/)
    expect(d.match(/M/g)).toHaveLength(4)
  }
})

it('accepts everyday names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'wisdom tooth')).toBe('third-molar')
  expect(matchAnswer(index, 'eye tooth')).toBe('canine')
  expect(matchAnswer(index, 'first bicuspid')).toBe('first-premolar')
})
