import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { brainGames } from '.'
import { brainParts } from './brain'

const [game] = brainGames

it('draws every part and nothing else', () => {
  expect(Object.keys(brainParts).sort()).toEqual(game.places.map((p) => p.id).sort())
  for (const d of Object.values(brainParts).flat()) expect(d).not.toMatch(/NaN|undefined/)
})

it('shows the hindbrain in both views', () => {
  for (const id of ['cerebellum', 'pons', 'medulla-oblongata', 'spinal-cord']) expect(brainParts[id]).toHaveLength(2)
})

it('accepts short names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'medulla')).toBe('medulla-oblongata')
  expect(matchAnswer(index, 'pituitary')).toBe('pituitary-gland')
})
