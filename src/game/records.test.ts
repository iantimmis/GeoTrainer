import { beforeEach, describe, expect, it } from 'vitest'
import { awardMedals, getRecord, isBetter, lastPlayed, medalsOf, recentWins, recordRun } from './records'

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

  it('awards a level medal for a complete run and a star for a flawless one, once', () => {
    expect(awardMedals('us', 'click', 'easy', { correct: 49, total: 50, ms: 1, misses: 0 })).toEqual([])
    expect(awardMedals('us', 'click', 'easy', { correct: 50, total: 50, ms: 1, misses: 2 })).toEqual(['easy'])
    expect(awardMedals('us', 'click', 'easy', { correct: 50, total: 50, ms: 1, misses: 0 })).toEqual(['star'])
    // Typing has no wrong answers to count, so it never wins the star.
    expect(awardMedals('us', 'type', 'hard', { correct: 50, total: 50, ms: 1, misses: 0 })).toEqual(['hard'])
    expect([...medalsOf('us', 50)].sort()).toEqual(['easy', 'hard', 'star'])
  })

  it('counts complete runs from before medals existed', () => {
    recordRun('us', 'drag', 'normal', { correct: 50, total: 50, ms: 1 })
    recordRun('us', 'drag', 'hard', { correct: 49, total: 50, ms: 1 })
    expect([...medalsOf('us', 50)]).toEqual(['normal'])
  })

  it('keeps when each medal was won, newest first', () => {
    awardMedals('us', 'click', 'easy', { correct: 50, total: 50, ms: 1, misses: 1 }, 1000)
    awardMedals('us', 'click', 'normal', { correct: 50, total: 50, ms: 1, misses: 0 }, 2000)
    expect(recentWins(5)).toEqual([
      { gameId: 'us', medal: 'star', at: 2000 },
      { gameId: 'us', medal: 'normal', at: 2000 },
      { gameId: 'us', medal: 'easy', at: 1000 },
    ])
  })
})
