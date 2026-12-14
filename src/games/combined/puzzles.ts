import { countries } from '../../data/countries'

/** Too small to make out in a shared outline. */
const TINY = new Set(['VAT', 'SMR', 'MCO', 'LIE', 'AND'])

/** A fixed shuffle, so the same puzzles come out on every load. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

const neighbours = new Map(countries.map((c) => [c.id, (c.borders ?? []).filter((b) => !TINY.has(b))] as const))

/**
 * Groups of two to four countries that touch, one grown from each country with
 * a land border: each group is drawn as a single outline to name every country in.
 */
export function makePuzzles(): string[][] {
  const random = seeded(20261213)
  const seen = new Set<string>()
  const out: string[][] = []
  for (const c of countries) {
    if (TINY.has(c.id) || !neighbours.get(c.id)?.length) continue
    const size = [2, 3, 3, 4][Math.floor(random() * 4)]
    const group = [c.id]
    while (group.length < size) {
      // Grow from any member, so groups wrap around rather than run in a line.
      const options = group.flatMap((id) => neighbours.get(id) ?? []).filter((id) => !group.includes(id))
      if (options.length === 0) break
      group.push(options[Math.floor(random() * options.length)])
    }
    const key = [...group].sort().join()
    if (group.length < 2 || seen.has(key)) continue
    seen.add(key)
    out.push(group)
  }
  return out
}
