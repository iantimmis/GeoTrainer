import { isTyped, type Level, type Mode } from './modes'

/** The result a finished run leaves behind. */
export interface RunRecord {
  correct: number
  total: number
  /** Time on the clock when the run ended. */
  ms: number
}

const KEY = 'geotrainer:records'
const LEGACY_KEY = 'geotrainer:bests'

/**
 * Medals a game can earn, kept forever once won: one for naming every place
 * on each level, and a star for a flawless run (every place, not one wrong
 * click or pick, in a mode where you can miss).
 */
export type Medal = Level | 'star'
export const MEDALS: Medal[] = ['easy', 'normal', 'hard', 'star']
export const MEDAL_NAMES: Record<Medal, string> = {
  easy: 'Bronze medal',
  normal: 'Silver medal',
  hard: 'Gold medal',
  star: 'Perfect star',
}

/** A medal as it was won, for the home page's latest medals. */
export interface MedalWin {
  gameId: string
  medal: Medal
  /** When it was won, in ms since the epoch. */
  at: number
}

type Store = {
  records: Record<string, RunRecord>
  last: Record<string, string>
  medals?: Record<string, Medal[]>
  /** Medals in the order they were won (only since dates were kept). */
  wins?: MedalWin[]
}

const keyFor = (gameId: string, mode: Mode, level: Level) => `${gameId}:${mode}:${level}`

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Store
    // Before modes existed, bests were complete untimed typing runs: { gameId: ms }.
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? '{}') as Record<string, number>
    const store: Store = { records: {}, last: {} }
    for (const [gameId, ms] of Object.entries(legacy)) {
      store.records[keyFor(gameId, 'type', 'easy')] = { correct: -1, total: -1, ms }
    }
    return store
  } catch {
    return { records: {}, last: {} }
  }
}

function write(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store))
  } catch {
    // Storage can be unavailable (private mode); the run still counts on screen.
  }
}

/** More correct answers wins; on a tie, the faster run wins. */
export function isBetter(a: RunRecord, b: RunRecord | undefined): boolean {
  if (!b) return true
  if (a.correct !== b.correct) return a.correct > b.correct
  return a.ms < b.ms
}

/** Legacy records only stored a time for a full set; fill in the set size on read. */
function complete(record: RunRecord | undefined, total: number): RunRecord | undefined {
  return record && record.correct < 0 ? { correct: total, total, ms: record.ms } : record
}

export function getRecord(gameId: string, mode: Mode, level: Level, total: number): RunRecord | undefined {
  return complete(read().records[keyFor(gameId, mode, level)], total)
}

/** Store a finished run; returns true when it is a new best for this mode and level. */
export function recordRun(gameId: string, mode: Mode, level: Level, run: RunRecord): boolean {
  const store = read()
  const key = keyFor(gameId, mode, level)
  store.last[gameId] = key
  const better = isBetter(run, complete(store.records[key], run.total))
  if (better) store.records[key] = run
  write(store)
  return better
}

/** The best record for the mode and level this game was last played in. */
export function lastPlayed(gameId: string, total: number): { mode: Mode; level: Level; record: RunRecord } | undefined {
  const store = read()
  const key = store.last[gameId] ?? keyFor(gameId, 'type', 'easy')
  const record = complete(store.records[key], total)
  if (!record) return undefined
  const [, mode, level] = key.split(':') as [string, Mode, Level]
  return { mode, level, record }
}

const regionKey = (family: string) => `region:${family}`

/** Remember which region of a family was opened last, so the hub reopens it. */
export function rememberRegion(family: string, gameId: string) {
  const store = read()
  if (store.last[regionKey(family)] === gameId) return
  store.last[regionKey(family)] = gameId
  write(store)
}

export function lastRegion(family: string): string | undefined {
  return read().last[regionKey(family)]
}

/**
 * Every medal a game has: the ones awarded, plus a level medal for any
 * complete run already on record (runs from before medals existed count).
 */
export function medalsOf(gameId: string, total: number): Set<Medal> {
  const store = read()
  const medals = new Set<Medal>(store.medals?.[gameId] ?? [])
  for (const [key, record] of Object.entries(store.records)) {
    const [id, , level] = key.split(':') as [string, Mode, Level]
    if (id === gameId && complete(record, total)?.correct === total) medals.add(level)
  }
  return medals
}

/** The medals a finished run wins, earned before or not. */
export function medalsWon(mode: Mode, level: Level, run: RunRecord & { misses: number }): Medal[] {
  if (run.correct < run.total) return []
  return !isTyped(mode) && run.misses === 0 ? [level, 'star'] : [level]
}

/** Award a finished run's medals; returns the ones that are new. */
export function awardMedals(
  gameId: string,
  mode: Mode,
  level: Level,
  run: RunRecord & { misses: number },
  now = Date.now(),
): Medal[] {
  const had = medalsOf(gameId, run.total)
  const fresh = medalsWon(mode, level, run).filter((m) => !had.has(m))
  if (fresh.length === 0) return []
  const store = read()
  store.medals = { ...store.medals, [gameId]: [...(store.medals?.[gameId] ?? []), ...fresh] }
  store.wins = [...(store.wins ?? []), ...fresh.map((medal) => ({ gameId, medal, at: now }))]
  write(store)
  return fresh
}

/** The medals won most recently, newest first. */
export function recentWins(count: number): MedalWin[] {
  return [...(read().wins ?? [])].reverse().slice(0, count)
}
