import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { presidentGames } from '.'
import { presidents } from './presidents'

const [game] = presidentGames

it('covers all 47 terms with 45 people', () => {
  expect(presidents.length).toBe(45)
  expect(presidents.flatMap(([, terms]) => terms).sort((a, b) => a - b)).toEqual(
    Array.from({ length: 47 }, (_, i) => i + 1),
  )
})

it('accepts surnames only where they name one president', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'lincoln')).toBe('16')
  expect(matchAnswer(index, 'fdr')).toBe('31')
  expect(matchAnswer(index, 'ulysses grant')).toBe('18')
  expect(matchAnswer(index, 'roosevelt')).toBeUndefined()
  expect(matchAnswer(index, 'bush')).toBeUndefined()
  expect(matchAnswer(index, 'george w bush')).toBe('42')
})
