import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import type { Board } from '../../game/types'
import { rockGames } from '.'

const [game] = rockGames
const board = game.board as Extract<Board, { kind: 'table' }>

it('gives every rock and mineral its own cell', () => {
  const spots = game.places.map((p) => board.cell(p.id)).map(({ row, col }) => `${row},${col}`)
  expect(new Set(spots).size).toBe(game.places.length)
})

it('puts the minerals in order of hardness', () => {
  expect(board.cell('talc').row).toBe(1)
  expect(board.cell('diamond').row).toBe(10)
})

it('accepts gem and common names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'sapphire')).toBe('corundum')
  expect(matchAnswer(index, 'feldspar')).toBe('orthoclase')
})
