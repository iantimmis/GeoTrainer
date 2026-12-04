import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { cellGames } from '.'
import { cellParts } from './cell'

const [game] = cellGames

it('draws every part and nothing else', () => {
  expect(Object.keys(cellParts).sort()).toEqual(game.places.map((p) => p.id).sort())
  for (const d of Object.values(cellParts)) expect(d).not.toMatch(/NaN|undefined/)
})

it('accepts short names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'rough er')).toBe('rough-er')
  expect(matchAnswer(index, 'golgi body')).toBe('golgi')
  expect(matchAnswer(index, 'mitochondrion')).toBe('mitochondria')
  expect(matchAnswer(index, 'plasma membrane')).toBe('cell-membrane')
})
