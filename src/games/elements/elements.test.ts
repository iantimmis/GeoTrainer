import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { elementGames } from '.'
import { cellOf } from './elements'

const [game] = elementGames

it('has all 118 elements in order with an unambiguous index', () => {
  expect(game.places).toHaveLength(118)
  expect(game.places[0].name).toBe('Hydrogen')
  expect(game.places[117].name).toBe('Oganesson')
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'aluminum')).toBe('13')
  expect(matchAnswer(index, 'sulphur')).toBe('16')
  expect(matchAnswer(index, 'cesium')).toBe('55')
})

it('lays the elements out in the standard table, each cell used once', () => {
  expect(cellOf(1)).toEqual({ row: 1, col: 1 })
  expect(cellOf(2)).toEqual({ row: 1, col: 18 })
  expect(cellOf(5)).toEqual({ row: 2, col: 13 })
  expect(cellOf(26)).toEqual({ row: 4, col: 8 })
  expect(cellOf(56)).toEqual({ row: 6, col: 2 })
  expect(cellOf(57)).toEqual({ row: 9, col: 3 })
  expect(cellOf(71)).toEqual({ row: 9, col: 17 })
  expect(cellOf(72)).toEqual({ row: 6, col: 4 })
  expect(cellOf(103)).toEqual({ row: 10, col: 17 })
  expect(cellOf(118)).toEqual({ row: 7, col: 18 })
  const cells = new Set(Array.from({ length: 118 }, (_, i) => JSON.stringify(cellOf(i + 1))))
  expect(cells.size).toBe(118)
})
