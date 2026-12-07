import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { areaPlaces, loadBrainAreas } from './areas'

it('draws every area and nothing else', async () => {
  const { shapes, context, lines } = await loadBrainAreas()
  expect(shapes.map((s) => s.id).sort()).toEqual(areaPlaces.map((p) => p.id).sort())
  for (const d of [...shapes.map((s) => s.d), context, lines]) expect(d).not.toMatch(/NaN|undefined/)
})

it('accepts short names', () => {
  const index = buildAnswerIndex(areaPlaces)
  expect(matchAnswer(index, 'motor cortex')).toBe('primary-motor-cortex')
  expect(matchAnswer(index, 'brocas area')).toBe('brocas-area')
  expect(matchAnswer(index, 'v1')).toBe('primary-visual-cortex')
})
