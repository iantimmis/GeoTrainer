import { describe, expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer, startsAnotherName } from './answers'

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

describe('startsAnotherName', () => {
  const index = buildAnswerIndex([
    { id: 'NE', name: 'Niger' },
    { id: 'NG', name: 'Nigeria' },
  ])

  it('flags a name that begins a longer open name', () => {
    expect(startsAnotherName(index, 'niger', new Set())).toBe(true)
  })

  it('stops flagging once the longer name is found', () => {
    expect(startsAnotherName(index, 'niger', new Set(['NG']))).toBe(false)
  })

  it('does not flag the longer name itself', () => {
    expect(startsAnotherName(index, 'nigeria', new Set())).toBe(false)
  })
})
