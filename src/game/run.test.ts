import { describe, expect, it } from 'vitest'
import { elapsed, initialRun, runReducer } from './run'

describe('runReducer', () => {
  it('records splits relative to the start and completes the set', () => {
    let s = runReducer(initialRun(2), { type: 'start', now: 1000 })
    s = runReducer(s, { type: 'found', id: 'a', now: 1500 })
    expect(s.status).toBe('running')
    s = runReducer(s, { type: 'found', id: 'b', now: 4000 })
    expect(s.status).toBe('complete')
    expect(s.splits).toEqual([
      { id: 'a', at: 500 },
      { id: 'b', at: 3000 },
    ])
    expect(elapsed(s, 99999)).toBe(3000)
  })

  it('ignores a place found twice', () => {
    let s = runReducer(initialRun(3), { type: 'found', id: 'a', now: 0 })
    s = runReducer(s, { type: 'found', id: 'a', now: 10 })
    expect(s.splits).toHaveLength(1)
  })

  it('freezes after giving up', () => {
    let s = runReducer(initialRun(3), { type: 'start', now: 0 })
    s = runReducer(s, { type: 'giveUp', now: 700 })
    s = runReducer(s, { type: 'found', id: 'a', now: 800 })
    expect(s.status).toBe('gaveUp')
    expect(s.splits).toHaveLength(0)
    expect(elapsed(s, 5000)).toBe(700)
  })
})
