import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { buildAnswerIndex, matchAnswer, startsAnotherName } from './answers'
import type { Level, Mode } from './modes'
import { rulesFor } from './modes'
import { awardMedals, getRecord, isBetter, recordRun, type Medal, type RunRecord } from './records'
import { elapsed, initialRun, isOver, runReducer, type RunState } from './run'
import { goalOf, type GameDefinition } from './types'

/** How long an answer that begins a longer name waits before it locks in. */
const PREFIX_HOLD_MS = 700

interface Options {
  mode: Mode
  level: Level
  /** When it names a place, only that place counts (the flag or name currently asked). */
  pickTarget?: (resolved: ReadonlySet<string>) => string | undefined
}

/** Drives one run of a game: answers, wrong tries, the clock and records. */
export function useRun(game: GameDefinition, { mode, level, pickTarget }: Options) {
  const total = goalOf(game)
  const rules = useMemo(() => rulesFor(level, total, mode), [level, total, mode])
  const index = useMemo(() => buildAnswerIndex(game.places), [game])
  const [run, dispatch] = useReducer(runReducer, total, initialRun)
  const [typed, setTyped] = useState('')
  // Wrong tries on each place so far, for modes that give a place away after too many.
  const [tries, setTries] = useState<Record<string, number>>({})
  // The best as it stood when this run began, so a new record can be shown against it.
  const [bestBefore, setBestBefore] = useState(() => getRecord(game.id, mode, level, total))
  const hold = useRef<number | undefined>(undefined)
  // Medals this run won for the first time, shown when it ends.
  const [newMedals, setNewMedals] = useState<Medal[]>([])

  const found = useMemo(() => new Set(run.splits.map((s) => s.id)), [run.splits])
  const resolved = useMemo(() => new Set([...found, ...run.forfeited]), [found, run.forfeited])
  const finished = isOver(run)
  const target = finished ? undefined : pickTarget?.(resolved)

  const clearHold = () => window.clearTimeout(hold.current)

  const lockIn = useCallback((id: string) => {
    clearHold()
    dispatch({ type: 'found', id, now: performance.now() })
    setTyped('')
  }, [])

  const type = useCallback(
    (text: string) => {
      if (finished) return
      clearHold()
      setTyped(text)
      if (run.status === 'ready' && text.trim()) dispatch({ type: 'start', now: performance.now() })
      const id = matchAnswer(index, text)
      if (!id || resolved.has(id)) return
      if (target !== undefined) {
        if (id === target) lockIn(id)
      } else if (startsAnotherName(index, text, resolved)) {
        hold.current = window.setTimeout(() => lockIn(id), PREFIX_HOLD_MS)
      } else {
        lockIn(id)
      }
    },
    [finished, resolved, index, lockIn, run.status, target],
  )

  /** Enter locks in an answer that was waiting on a longer name; returns whether it counted. */
  const submit = useCallback((): boolean => {
    const id = matchAnswer(index, typed)
    if (!id || resolved.has(id) || (target !== undefined && id !== target)) return false
    lockIn(id)
    return true
  }, [resolved, index, lockIn, target, typed])

  /**
   * The player put `expected` on `actual` (a click or a drop). Right is a find;
   * wrong is a miss, and too many misses on one place gives it away.
   */
  const attempt = useCallback(
    (expected: string, actual: string): boolean => {
      if (finished || resolved.has(expected)) return false
      const now = performance.now()
      if (expected === actual) {
        dispatch({ type: 'found', id: expected, now })
        return true
      }
      dispatch({ type: 'miss', now })
      const used = (tries[expected] ?? 0) + 1
      setTries((t) => ({ ...t, [expected]: used }))
      if (used >= rules.triesPerPlace) dispatch({ type: 'forfeit', id: expected, now })
      return false
    },
    [finished, resolved, rules.triesPerPlace, tries],
  )

  const giveUp = useCallback(() => {
    clearHold()
    dispatch({ type: 'giveUp', now: performance.now() })
  }, [])

  const timeUp = useCallback(() => {
    clearHold()
    dispatch({ type: 'timeUp', now: performance.now() })
  }, [])

  const restart = useCallback(() => {
    clearHold()
    setTyped('')
    setTries({})
    setBestBefore(getRecord(game.id, mode, level, total))
    setNewMedals([])
    dispatch({ type: 'reset', total })
  }, [game.id, level, mode, total])

  useEffect(() => clearHold, [])

  const result: RunRecord | undefined = finished ? { correct: found.size, total, ms: elapsed(run, 0) } : undefined
  const better = result !== undefined && result.correct > 0 && isBetter(result, bestBefore)
  const best = better ? result : bestBefore
  // A first run cut short (given up or out of time) still sets the record, but isn't cheered as a best.
  const newBest = better && (run.status === 'complete' || bestBefore !== undefined)

  const correct = result?.correct
  const ms = result?.ms
  const misses = run.misses
  useEffect(() => {
    if (!correct || ms === undefined) return
    // Medals first: once the run is on record it would already count as an earned level medal.
    setNewMedals(awardMedals(game.id, mode, level, { correct, total, ms, misses }))
    recordRun(game.id, mode, level, { correct, total, ms })
    // Only the end of a run settles its record; misses cannot change after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [correct, game.id, level, mode, ms, total])

  return {
    run,
    rules,
    typed,
    found,
    resolved,
    finished,
    target,
    tries: target ? (tries[target] ?? 0) : 0,
    best,
    bestBefore,
    result,
    newBest,
    newMedals,
    type,
    submit,
    attempt,
    giveUp,
    timeUp,
    restart,
  }
}

/**
 * Milliseconds on the run clock, ticking every frame while the run is live.
 * With a time limit, calls `onTimeUp` once the limit is reached.
 */
export function useClock(run: RunState, timeLimitMs?: number, onTimeUp?: () => void): number {
  const [now, setNow] = useState(() => performance.now())
  useEffect(() => {
    if (run.status !== 'running') return
    let frame = requestAnimationFrame(function tick(t) {
      setNow(t)
      if (timeLimitMs !== undefined && run.startedAt !== null && t - run.startedAt >= timeLimitMs) {
        onTimeUp?.()
        return
      }
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [run.status, run.startedAt, timeLimitMs, onTimeUp])
  return elapsed(run, now)
}
