import { expect, it } from 'vitest'
import { isRight } from '../../game/puzzles'
import { algebraPuzzles } from './algebra'
import { geometryPuzzles } from './geometry'

for (const [name, bank] of [
  ['geometry', geometryPuzzles],
  ['algebra', algebraPuzzles],
] as const) {
  it(`has a full ${name} bank with unique ids`, () => {
    expect(bank.length).toBeGreaterThanOrEqual(30)
    expect(new Set(bank.map((p) => p.id)).size).toBe(bank.length)
  })

  it(`accepts each ${name} puzzle's own answer`, () => {
    for (const p of bank) expect(isRight(p, p.answers[0]), p.id).toBe(true)
  })
}

it('keeps figure labels inside their drawings', () => {
  for (const p of geometryPuzzles)
    for (const [x, y] of p.figure?.labels ?? []) {
      const [w, h] = p.figure!.size
      expect(x, p.id).toBeGreaterThanOrEqual(0)
      expect(x, p.id).toBeLessThanOrEqual(w)
      expect(y, p.id).toBeGreaterThanOrEqual(0)
      expect(y, p.id).toBeLessThanOrEqual(h)
    }
})
