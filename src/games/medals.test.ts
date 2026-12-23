import { beforeEach, describe, expect, it } from 'vitest'
import { recordRun } from '../game/records'
import { findGame, regionsOf } from '.'
import { metaOf } from './catalog'
import { coverageFor as coverage, medalsFor as medals } from './medals'
import type { GameDefinition } from '../game/types'
import type { Level } from '../game/modes'

const medalsFor = (g: GameDefinition) => medals(metaOf(g))
const coverageFor = (g: GameDefinition, l: Level) => coverage(metaOf(g), l)

const memory = new Map<string, string>()
beforeEach(() => {
  memory.clear()
  globalThis.localStorage = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
  } as Storage
})

const finish = (id: string, level: 'easy' | 'normal' | 'hard') => {
  const n = findGame(id)!.places.length
  recordRun(id, 'type', level, { correct: n, total: n, ms: 1000 })
}

describe('family medals', () => {
  const world = findGame('world')!
  const parts = regionsOf(world).filter((g) => g !== world)

  it('gives every continent the medal the World won', () => {
    finish('world', 'normal')
    expect(medalsFor(findGame('europe')!).has('normal')).toBe(true)
    expect(coverageFor(world, 'normal')).toEqual({ done: parts.length, of: parts.length })
  })

  it('gives the World a medal once every continent has it', () => {
    finish('europe', 'easy')
    expect(medalsFor(world).has('easy')).toBe(false)
    expect(coverageFor(world, 'easy')).toEqual({ done: 1, of: parts.length })
    for (const g of parts) finish(g.id, 'easy')
    expect(medalsFor(world).has('easy')).toBe(true)
  })

  it('leaves a game outside a family alone', () => {
    finish('us-states', 'hard')
    expect([...medalsFor(findGame('us-states')!)]).toEqual(['hard'])
    expect(coverageFor(findGame('us-states')!, 'hard')).toBeUndefined()
  })
})
