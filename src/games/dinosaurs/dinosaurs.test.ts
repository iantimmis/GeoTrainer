import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import type { Board } from '../../game/types'
import { dinosaurGames } from '.'

const [game] = dinosaurGames
const board = game.board as Extract<Board, { kind: 'table' }>

it('gives every dinosaur its own cell', () => {
  const spots = game.places.map((p) => board.cell(p.id)).map(({ row, col }) => `${row},${col}`)
  expect(new Set(spots).size).toBe(game.places.length)
})

it('lays the periods out oldest first', () => {
  const firstRow = (period: string) =>
    Math.min(
      ...game.places
        .map((p) => board.cell(p.id))
        .filter((c) => c.number === period)
        .map((c) => c.row),
    )
  expect(firstRow('Triassic')).toBeLessThan(firstRow('Jurassic'))
  expect(firstRow('Jurassic')).toBeLessThan(firstRow('Cretaceous'))
})

it('accepts T. rex', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 't rex')).toBe('tyrannosaurus')
  expect(matchAnswer(index, 'T. rex')).toBe('tyrannosaurus')
})
