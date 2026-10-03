const KEY = 'geotrainer:bests'

type Bests = Record<string, number>

function read(): Bests {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Bests
  } catch {
    return {}
  }
}

/** Fastest complete run for a game, if this browser has one. */
export function getBest(gameId: string): number | undefined {
  return read()[gameId]
}

/** Store a complete run's time; returns true when it beat the old best. */
export function recordRun(gameId: string, ms: number): boolean {
  const bests = read()
  const old = bests[gameId]
  if (old !== undefined && old <= ms) return false
  bests[gameId] = ms
  try {
    localStorage.setItem(KEY, JSON.stringify(bests))
  } catch {
    // Storage can be unavailable (private mode); the run still counts on screen.
  }
  return true
}
