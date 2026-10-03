import { describe, expect, it } from 'vitest'
import { nextOpen } from './flagCursor'

const order = ['a', 'b', 'c', 'd'].map((id) => ({ id, name: id }))

describe('nextOpen', () => {
  it('stays on an open place', () => {
    expect(nextOpen(order, 'b', new Set())).toBe('b')
  })

  it('moves past found places and wraps', () => {
    expect(nextOpen(order, 'c', new Set(['c', 'd']))).toBe('a')
  })

  it('skips to the next open place', () => {
    expect(nextOpen(order, 'a', new Set(['b']), true)).toBe('c')
  })

  it('returns undefined when everything is found', () => {
    expect(nextOpen(order, 'a', new Set(['a', 'b', 'c', 'd']))).toBeUndefined()
  })
})
