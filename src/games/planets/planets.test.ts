import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { planetGames } from '.'
import { drawSystem } from './system'

const [game] = planetGames

it('draws every body once and nothing else', () => {
  const drawn = drawSystem().shapes.map((s) => s.id)
  expect(drawn.sort()).toEqual(game.places.map((p) => p.id).sort())
  for (const s of drawSystem().shapes) expect(s.d).not.toMatch(/NaN|undefined/)
})

it('accepts the Moon by its other names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'luna')).toBe('moon')
  expect(matchAnswer(index, 'the sun')).toBe('sun')
})
