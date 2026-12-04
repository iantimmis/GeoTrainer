import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { islands } from './islands'
import { findIslands } from './map'

it('finds a landmass of its own for every island', async () => {
  const found = await findIslands(islands)
  expect(found.features.map((f) => f.id)).toEqual(islands.map((i) => i.id))
  const shapes = new Set(found.features.map((f) => JSON.stringify(f.geometry.coordinates[0][0])))
  expect(shapes.size).toBe(islands.length)
})

it('accepts other names', () => {
  const index = buildAnswerIndex(islands)
  expect(matchAnswer(index, 'majorca')).toBe('mallorca')
  expect(matchAnswer(index, 'big island')).toBe('hawaii')
  expect(matchAnswer(index, 'kalimantan')).toBe('borneo')
})
