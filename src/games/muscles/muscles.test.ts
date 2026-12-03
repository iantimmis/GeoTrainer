import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { muscleGames } from '.'
import { muscleShapes } from './body'

const [game] = muscleGames

it('draws every muscle and nothing else', () => {
  expect([...new Set(muscleShapes.map((s) => s.id))].sort()).toEqual(game.places.map((p) => p.id).sort())
  for (const s of muscleShapes) expect(s.d).not.toMatch(/NaN|undefined/)
})

it('accepts gym names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'lats')).toBe('latissimus-dorsi')
  expect(matchAnswer(index, 'quads')).toBe('quadriceps')
  expect(matchAnswer(index, 'calf')).toBe('gastrocnemius')
})
