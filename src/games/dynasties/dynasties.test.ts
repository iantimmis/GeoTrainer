import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { dynastyGames } from '.'

const [game] = dynastyGames

it('has 33 dynasties, each in its own cell', () => {
  expect(game.places).toHaveLength(33)
  if (game.board.kind !== 'table') throw new Error('not a table')
  const cells = game.places.map((p) => (game.board.kind === 'table' ? game.board.cell(p.id) : undefined)!)
  expect(new Set(cells.map((c) => `${c.row} ${c.col}`)).size).toBe(33)
})

it('accepts other names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'qing dynasty')).toBe('qing')
  expect(matchAnswer(index, 'eastern jin')).toBe('jin')
  expect(matchAnswer(index, 'jurchen')).toBe('jurchen-jin')
  expect(matchAnswer(index, 'wu')).toBe('eastern-wu')
})
