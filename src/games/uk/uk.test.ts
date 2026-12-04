import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import regions from '../../data/regions-gb.json'
import { ukPlaces } from '.'

it('has a shape for every county', () => {
  expect(regions.features.map((f) => f.id).sort()).toEqual(ukPlaces.map((p) => p.id).sort())
})

it('accepts the everyday names', () => {
  const index = buildAnswerIndex(ukPlaces)
  expect(matchAnswer(index, 'county durham')).toBe('durham')
  expect(matchAnswer(index, 'derry')).toBe('londonderry')
  expect(matchAnswer(index, 'outer hebrides')).toBe('na-h-eileanan-siar')
  expect(matchAnswer(index, 'london')).toBe('greater-london')
})
