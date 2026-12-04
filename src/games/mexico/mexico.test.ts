import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import regions from '../../data/regions-mx.json'
import { mexicoPlaces } from '.'

it('has a shape for every state and Mexico City', () => {
  expect(regions.features.map((f) => f.id).sort()).toEqual(mexicoPlaces.map((p) => p.id).sort())
})

it('tells the State of Mexico from Mexico City', () => {
  const index = buildAnswerIndex(mexicoPlaces)
  expect(matchAnswer(index, 'cdmx')).toBe('mexico-city')
  expect(matchAnswer(index, 'estado de mexico')).toBe('mexico')
  expect(matchAnswer(index, 'nuevo leon')).toBe('nuevo-leon')
})
