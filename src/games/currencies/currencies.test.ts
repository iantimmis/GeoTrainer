import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { currencyPlaces } from '.'
import { countryCurrency, currencyNames } from './currencies'

it('gives every country a currency the game knows', () => {
  expect(Object.keys(countryCurrency).sort()).toEqual(countries.map((c) => c.id).sort())
  for (const code of Object.values(countryCurrency)) expect(currencyNames[code]).toBeDefined()
})

it('uses every currency it lists', () => {
  expect(new Set(Object.values(countryCurrency)).size).toBe(Object.keys(currencyNames).length)
})

it('accepts codes, everyday names and unique bare units', () => {
  const index = buildAnswerIndex(currencyPlaces)
  expect(matchAnswer(index, 'usd')).toBe('usd')
  expect(matchAnswer(index, 'pound sterling')).toBe('gbp')
  expect(matchAnswer(index, 'yen')).toBe('jpy')
  expect(matchAnswer(index, 'euro')).toBe('eur')
  expect(matchAnswer(index, 'dollar')).toBeUndefined()
})
