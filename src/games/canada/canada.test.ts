import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import regions from '../../data/regions-ca.json'
import { canadaPlaces } from '.'

it('has a shape for every province and territory', () => {
  expect(regions.features.map((f) => f.id).sort()).toEqual(canadaPlaces.map((p) => p.id).sort())
})

it('accepts short names', () => {
  const index = buildAnswerIndex(canadaPlaces)
  expect(matchAnswer(index, 'pei')).toBe('prince-edward-island')
  expect(matchAnswer(index, 'québec')).toBe('quebec')
  expect(matchAnswer(index, 'bc')).toBe('british-columbia')
})
