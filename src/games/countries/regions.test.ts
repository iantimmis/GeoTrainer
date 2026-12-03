import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { countryGames } from '.'

const game = (id: string) => countryGames.find((g) => g.id === id)!

it('counts the Lesser Antilles in North America', () => {
  const northAmerica = game('north-america').places.map((p) => p.id)
  expect(northAmerica).toHaveLength(23)
  expect(northAmerica).toContain('BRB')
  expect(game('world').places).toHaveLength(countries.length)
})

it('covers every country exactly once across the continents', () => {
  const ids = countryGames.filter((g) => g.id !== 'world').flatMap((g) => g.places.map((p) => p.id))
  expect(ids.sort()).toEqual(countries.map((c) => c.id).sort())
})
