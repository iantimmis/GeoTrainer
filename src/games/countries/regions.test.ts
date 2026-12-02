import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { countryGames } from '.'

const game = (id: string) => countryGames.find((g) => g.id === id)!

it('splits the Lesser Antilles out of North America', () => {
  const antilles = game('lesser-antilles').places.map((p) => p.id)
  const northAmerica = game('north-america').places.map((p) => p.id)
  expect(antilles).toHaveLength(8)
  expect(northAmerica).toHaveLength(15)
  expect(northAmerica.filter((id) => antilles.includes(id))).toEqual([])
  expect(game('world').places).toHaveLength(countries.length)
})
