import type { Place } from '../game/types'

export function shuffled<T>(items: T[]): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * The first place not yet found, walking `order` from `fromId` (inclusive,
 * or the one after it with `skip`) and wrapping around.
 */
export function nextOpen(
  order: Place[],
  fromId: string | undefined,
  found: ReadonlySet<string>,
  skip = false,
): string | undefined {
  const start =
    Math.max(
      0,
      order.findIndex((p) => p.id === fromId),
    ) + (skip ? 1 : 0)
  for (let k = 0; k < order.length; k++) {
    const place = order[(start + k) % order.length]
    if (!found.has(place.id)) return place.id
  }
  return undefined
}
