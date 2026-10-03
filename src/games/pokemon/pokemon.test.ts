import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { pokemonGames } from '.'

const [game] = pokemonGames

it('has all 151 in Pokédex order with an unambiguous index', () => {
  expect(game.places).toHaveLength(151)
  expect(game.places[0].name).toBe('Bulbasaur')
  expect(game.places[24]).toMatchObject({ id: '25', name: 'Pikachu' })
  expect(game.places[150].name).toBe('Mew')
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'nidoran f')).toBe('29')
  expect(matchAnswer(index, 'nidoran male')).toBe('32')
  expect(matchAnswer(index, 'mr mime')).toBe('122')
  expect(matchAnswer(index, 'farfetchd')).toBe('83')
})
