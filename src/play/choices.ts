import type { Place } from '../game/types'
import { shuffled } from './flagCursor'

/**
 * Up to `count` options for `target`: the right answer plus wrong ones,
 * drawn first from the same region (so Europe's flags are tested against
 * Europe's names), then from the rest of the set, in a random order.
 */
export function choicesFor(target: string, places: Place[], count = 4, region?: (id: string) => string): Place[] {
  const answer = places.find((p) => p.id === target)
  if (!answer) return []
  const others = shuffled(places.filter((p) => p.id !== target))
  const home = region?.(target)
  const near = home ? others.filter((p) => region?.(p.id) === home) : []
  const far = others.filter((p) => !near.includes(p))
  return shuffled([answer, ...[...near, ...far].slice(0, count - 1)])
}
