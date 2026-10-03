import { describe, expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from './answers'

const places = [
  { id: 'CI', name: "Côte d'Ivoire", aliases: ['Ivory Coast'] },
  { id: 'CZ', name: 'Czechia', aliases: ['Czech Republic'] },
]

describe('answer index', () => {
  it('matches names and aliases loosely', () => {
    const index = buildAnswerIndex(places)
    expect(matchAnswer(index, 'cote divoire')).toBe('CI')
    expect(matchAnswer(index, 'IVORY COAST')).toBe('CI')
    expect(matchAnswer(index, 'czech republic')).toBe('CZ')
  })

  it('does not match partial names', () => {
    const index = buildAnswerIndex(places)
    expect(matchAnswer(index, 'czech')).toBeUndefined()
  })

  it('rejects an alias shared by two places', () => {
    expect(() =>
      buildAnswerIndex([
        { id: 'A', name: 'Congo' },
        { id: 'B', name: 'Republic of Congo', aliases: ['Congo'] },
      ]),
    ).toThrow(/ambiguous/)
  })
})
