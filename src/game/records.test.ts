import { beforeEach, describe, expect, it } from 'vitest'
import { getRecord, isBetter, lastPlayed, recordRun } from './records'

const memory = new Map<string, string>()
beforeEach(() => {
  memory.clear()
  globalThis.localStorage = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
  } as Storage
})

describe('records', () => {
  it('ranks by correct answers, then time', () => {
    expect(isBetter({ correct: 40, total: 50, ms: 90_000 }, { correct: 39, total: 50, ms: 10_000 })).toBe(true)
    expect(isBetter({ correct: 40, total: 50, ms: 90_000 }, { correct: 40, total: 50, ms: 80_000 })).toBe(false)
  })

  it('keeps one best per mode and level', () => {
    expect(recordRun('us', 'type', 'hard', { correct: 30, total: 50, ms: 200_000 })).toBe(true)
    expect(recordRun('us', 'type', 'hard', { correct: 20, total: 50, ms: 100_000 })).toBe(false)
    expect(recordRun('us', 'click', 'hard', { correct: 10, total: 50, ms: 100_000 })).toBe(true)
    expect(getRecord('us', 'type', 'hard', 50)?.correct).toBe(30)
    expect(lastPlayed('us', 50)).toMatchObject({ mode: 'click', level: 'hard' })
  })

  it('reads bests saved before modes existed as full easy typing runs', () => {
    memory.set('geotrainer:bests', JSON.stringify({ us: 250_000 }))
    expect(getRecord('us', 'type', 'easy', 50)).toEqual({ correct: 50, total: 50, ms: 250_000 })
  })
})
