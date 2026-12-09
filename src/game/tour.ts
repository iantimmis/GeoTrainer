/**
 * A tour plays every game in a family one after another (every country's
 * borders), in a shuffled order that is kept between visits. When the last one
 * is done, a new shuffle starts.
 */
interface Tour {
  order: string[]
  at: number
}

const key = (family: string) => `memtrainer.tour.${family}`

function shuffle<T>(items: T[]): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function save(family: string, tour: Tour) {
  try {
    localStorage.setItem(key(family), JSON.stringify(tour))
  } catch {
    // Private browsing: the tour starts over next visit.
  }
}

/** The saved tour, or a fresh shuffle if there is none or the family's games have changed. */
function load(family: string, ids: string[]): Tour {
  try {
    const tour = JSON.parse(localStorage.getItem(key(family)) ?? 'null') as Tour | null
    const same = tour && tour.order.length === ids.length && ids.every((id) => tour.order.includes(id))
    if (same && tour.at >= 0 && tour.at < ids.length) return tour
  } catch {
    // Unreadable: start a new one.
  }
  const fresh = { order: shuffle(ids), at: 0 }
  save(family, fresh)
  return fresh
}

/** The game the tour is on now. */
export function currentInTour(family: string, ids: string[]): string {
  const tour = load(family, ids)
  return tour.order[tour.at]
}

/** Where `id` sits in the tour, 1-based, and how long the tour is. */
export function tourPosition(family: string, ids: string[], id: string): { at: number; of: number } {
  const tour = load(family, ids)
  return { at: tour.order.indexOf(id) + 1, of: ids.length }
}

/** Moves on from `id` and returns the next game, reshuffling after the last one. */
export function advanceTour(family: string, ids: string[], id: string): string {
  const tour = load(family, ids)
  const i = tour.order.indexOf(id)
  const next = i + 1 >= ids.length ? { order: shuffle(ids), at: 0 } : { order: tour.order, at: i + 1 }
  save(family, next)
  return next.order[next.at]
}
