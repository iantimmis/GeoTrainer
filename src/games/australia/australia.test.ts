import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import regions from '../../data/regions-au.json'
import { australiaPlaces } from '.'

it('has a shape for every state and territory', () => {
  expect(regions.features.map((f) => f.id).sort()).toEqual(australiaPlaces.map((p) => p.id).sort())
})

it('accepts the usual abbreviations', () => {
  const index = buildAnswerIndex(australiaPlaces)
  expect(matchAnswer(index, 'nsw')).toBe('new-south-wales')
  expect(matchAnswer(index, 'act')).toBe('australian-capital-territory')
})
