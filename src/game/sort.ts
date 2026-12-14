import type { SortItem } from './types'

/**
 * Deals a round: `count` items in a random order, each at least `minGap` from
 * every other in value, so the right order is never a coin toss.
 */
export function deal(items: SortItem[], count: number, minGap: number, random = Math.random): SortItem[] {
  const pool = items.slice()
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const hand: SortItem[] = []
  for (const item of pool) {
    if (hand.every((h) => Math.abs(h.value - item.value) >= minGap)) hand.push(item)
    if (hand.length === count) break
  }
  return hand
}

/** The right order: highest value first. */
export const sorted = (hand: SortItem[]) => hand.slice().sort((a, b) => b.value - a.value)

/** For each slot, whether the item locked there is the one that belongs there. */
export function marks(slots: (SortItem | undefined)[], hand: SortItem[]): boolean[] {
  const right = sorted(hand)
  return slots.map((item, i) => item?.id === right[i]?.id)
}

interface SortRecord {
  best: number
  perfect: number
  rounds: number
}

const key = (gameId: string) => `memtrainer.sort.${gameId}`

export function sortRecord(gameId: string): SortRecord {
  try {
    const r = JSON.parse(localStorage.getItem(key(gameId)) ?? 'null') as SortRecord | null
    if (r) return r
  } catch {
    // Unreadable: start fresh.
  }
  return { best: 0, perfect: 0, rounds: 0 }
}

/** Saves a finished round and returns the record before it, to tell a new best. */
export function saveRound(gameId: string, right: number, count: number): SortRecord {
  const before = sortRecord(gameId)
  const after = {
    best: Math.max(before.best, right),
    perfect: before.perfect + (right === count ? 1 : 0),
    rounds: before.rounds + 1,
  }
  try {
    localStorage.setItem(key(gameId), JSON.stringify(after))
  } catch {
    // Private browsing: not kept.
  }
  return before
}
