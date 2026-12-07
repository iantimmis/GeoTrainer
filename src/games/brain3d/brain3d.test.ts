import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { brainPlaces } from '.'
import { buildBrain, SHELL } from './anatomy'

const parts = buildBrain()

it('models every part, and only those', () => {
  expect([...new Set(parts.map((p) => p.id))].sort()).toEqual(brainPlaces.map((p) => p.id).sort())
  for (const id of SHELL) expect(brainPlaces.some((p) => p.id === id)).toBe(true)
})

it('builds clean meshes', () => {
  for (const { id, mesh } of parts) {
    expect(mesh.indices.length, id).toBeGreaterThan(0)
    expect(mesh.positions.every(Number.isFinite), id).toBe(true)
    expect(mesh.normals.every(Number.isFinite), id).toBe(true)
    expect(
      mesh.indices.reduce((a, b) => Math.max(a, b), 0),
      id,
    ).toBeLessThan(mesh.positions.length / 3)
  }
})

it('keeps the deep parts inside the brain', () => {
  const extent = (id: string) => {
    const p = parts.find((x) => x.id === id)!.mesh.positions
    const ys = p.filter((_, i) => i % 3 === 1)
    return [ys.reduce((a, b) => Math.min(a, b)), ys.reduce((a, b) => Math.max(a, b))]
  }
  const [, top] = extent('parietal-lobe')
  for (const id of ['thalamus', 'hippocampus', 'amygdala', 'corpus-callosum']) expect(extent(id)[1]).toBeLessThan(top)
})

it('accepts other names', () => {
  const index = buildAnswerIndex(brainPlaces)
  expect(matchAnswer(index, 'medulla')).toBe('medulla-oblongata')
  expect(matchAnswer(index, 'putamen')).toBe('basal-ganglia')
  expect(matchAnswer(index, 'pituitary')).toBe('pituitary-gland')
})
