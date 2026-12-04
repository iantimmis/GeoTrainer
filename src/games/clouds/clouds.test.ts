import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { cloudGames } from '.'
import { cloudShapes } from './sky'

const [game] = cloudGames

it('draws every kind of cloud and nothing else', () => {
  expect(Object.keys(cloudShapes).sort()).toEqual(game.places.map((p) => p.id).sort())
  for (const d of Object.values(cloudShapes)) expect(d).not.toMatch(/NaN|undefined/)
})

it('accepts thunderhead for cumulonimbus', () => {
  expect(matchAnswer(buildAnswerIndex(game.places), 'thunderhead')).toBe('cumulonimbus')
})
