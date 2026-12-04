import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { pokemonGames } from '.'

const all = pokemonGames.find((g) => g.id === 'pokemon-all')!
const gen = (n: number) => pokemonGames.find((g) => g.region?.label === `Gen ${n}`)!

it('has every Pokémon in Pokédex order with an unambiguous index', () => {
  expect(all.places).toHaveLength(1025)
  expect(all.places[0].name).toBe('Bulbasaur')
  expect(all.places[24]).toMatchObject({ id: '25', name: 'Pikachu' })
  expect(all.places[1024].name).toBe('Pecharunt')
  const index = buildAnswerIndex(all.places)
  expect(index.size).toBeGreaterThan(1025)
  expect(matchAnswer(index, 'nidoran f')).toBe('29')
  expect(matchAnswer(index, 'nidoran male')).toBe('32')
  expect(matchAnswer(index, 'mr mime')).toBe('122')
  expect(matchAnswer(index, 'farfetchd')).toBe('83')
  expect(matchAnswer(index, 'type null')).toBe('772')
  expect(matchAnswer(index, 'flabebe')).toBe('669')
})

it('splits into nine generations that add up to all of them', () => {
  expect(pokemonGames).toHaveLength(10)
  expect(gen(1)).toMatchObject({ id: 'pokemon-151' })
  expect(gen(1).places).toHaveLength(151)
  expect(gen(1).places[150].name).toBe('Mew')
  expect(gen(2).places[0]).toMatchObject({ id: '152', name: 'Chikorita' })
  expect(gen(9).places.at(-1)?.name).toBe('Pecharunt')
  expect(pokemonGames.slice(1).reduce((n, g) => n + g.places.length, 0)).toBe(1025)
})
