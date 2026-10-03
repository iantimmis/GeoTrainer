import { describe, expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../game/answers'
import { countries } from './countries'

const count = (continent: string) => countries.filter((c) => c.continent === continent).length

describe('countries', () => {
  it('has 197 countries split across six continents', () => {
    expect(countries).toHaveLength(197)
    expect(count('Africa')).toBe(54)
    expect(count('Asia')).toBe(48)
    expect(count('Europe')).toBe(46)
    expect(count('North America')).toBe(23)
    expect(count('South America')).toBe(12)
    expect(count('Oceania')).toBe(14)
  })

  it('builds an unambiguous answer index', () => {
    const index = buildAnswerIndex(countries)
    expect(matchAnswer(index, 'ivory coast')).toBe('CIV')
    expect(matchAnswer(index, "cote d'ivoire")).toBe('CIV')
    expect(matchAnswer(index, 'the gambia')).toBe('GMB')
    expect(matchAnswer(index, 'drc')).toBe('COD')
    expect(matchAnswer(index, 'congo')).toBe('COG')
    expect(matchAnswer(index, 'turkey')).toBe('TUR')
  })
})
