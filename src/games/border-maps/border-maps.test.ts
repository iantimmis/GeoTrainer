import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { modesFor } from '../../game/modes'
import { borderMapGames } from '.'

it('has one map per country, each asking for just that country', () => {
  expect(borderMapGames).toHaveLength(countries.length)
  expect(new Set(borderMapGames.map((g) => g.id)).size).toBe(countries.length)
  for (const g of borderMapGames) expect(g.places).toHaveLength(1)
})

it('plays as a tour, typing names only', () => {
  const [game] = borderMapGames
  expect(game.region?.tour).toBe(true)
  expect(modesFor(game.board)).toEqual(['type'])
})
