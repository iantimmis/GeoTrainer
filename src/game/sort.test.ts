import { expect, it } from 'vitest'
import { deal, marks, sorted } from './sort'
import type { SortItem } from './types'

const items: SortItem[] = Array.from({ length: 40 }, (_, i) => ({ id: `c${i}`, name: `C${i}`, value: i * 0.7 }))

it('deals items far enough apart', () => {
  const hand = deal(items, 7, 1.5)
  expect(hand).toHaveLength(7)
  for (const a of hand)
    for (const b of hand) if (a !== b) expect(Math.abs(a.value - b.value)).toBeGreaterThanOrEqual(1.5)
})

it('marks each slot right or wrong against the true order', () => {
  const hand = [items[1], items[10], items[5]]
  const right = sorted(hand)
  expect(right.map((i) => i.id)).toEqual(['c10', 'c5', 'c1'])
  expect(marks([items[10], items[1], items[5]], hand)).toEqual([true, false, false])
  expect(marks(right, hand)).toEqual([true, true, true])
})
