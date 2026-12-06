import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { findCaribbean } from './map'
import { caribbean } from './places'

it('finds an outline for every country and territory', async () => {
  const found = await findCaribbean(caribbean)
  expect(found.features.map((f) => f.id)).toEqual(caribbean.map((p) => p.id))
})

it('accepts short names', () => {
  const index = buildAnswerIndex(caribbean)
  expect(matchAnswer(index, 'st barts')).toBe('saint-barthelemy')
  expect(matchAnswer(index, 'turks and caicos')).toBe('turks-and-caicos-islands')
  expect(matchAnswer(index, 'curacao')).toBe('curacao')
})
