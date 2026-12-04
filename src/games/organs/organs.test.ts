import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { organGames } from '.'
import { organs } from './body'

const [game] = organGames

it('draws every organ and nothing else', () => {
  expect(Object.keys(organs).sort()).toEqual(game.places.map((p) => p.id).sort())
  for (const d of Object.values(organs)) expect(d).not.toMatch(/NaN|undefined/)
})

it('accepts everyday names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'windpipe')).toBe('trachea')
  expect(matchAnswer(index, 'colon')).toBe('large-intestine')
  expect(matchAnswer(index, 'gall bladder')).toBe('gallbladder')
  expect(matchAnswer(index, 'kidney')).toBe('kidneys')
})
