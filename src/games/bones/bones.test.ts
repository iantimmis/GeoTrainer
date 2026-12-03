import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { boneGames } from '.'
import { bones } from './skeleton'

const [game] = boneGames

it('draws every bone and nothing else', () => {
  expect(Object.keys(bones).sort()).toEqual(game.places.map((p) => p.id).sort())
  for (const d of Object.values(bones)) expect(d).not.toMatch(/NaN|undefined/)
})

it('accepts everyday names alongside the anatomical ones', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'collarbone')).toBe('clavicle')
  expect(matchAnswer(index, 'kneecap')).toBe('patella')
  expect(matchAnswer(index, 'thigh bone')).toBe('femur')
  expect(matchAnswer(index, 'skull')).toBe('cranium')
  expect(matchAnswer(index, 'phalanx')).toBe('phalanges')
  expect(matchAnswer(index, 'tailbone')).toBe('coccyx')
})
