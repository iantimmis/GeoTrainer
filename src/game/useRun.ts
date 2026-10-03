import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { buildAnswerIndex, matchAnswer, startsAnotherName } from './answers'
import { getBest, recordRun } from './bests'
import { elapsed, initialRun, runReducer } from './run'
import type { GameDefinition } from './types'

/** How long an answer that begins a longer name waits before it locks in. */
const PREFIX_HOLD_MS = 700

/**
 * Drives one game's run. When `pickTarget` names a place, only that place
 * counts (the flag currently asked about); otherwise any open place does.
 */
export function useRun(game: GameDefinition, pickTarget?: (found: ReadonlySet<string>) => string | undefined) {
  const index = useMemo(() => buildAnswerIndex(game.places), [game])
  const [run, dispatch] = useReducer(runReducer, game.places.length, initialRun)
  const [typed, setTyped] = useState('')
  // The best as it stood when this run began, so a new record can be shown against it.
  const [bestBefore, setBestBefore] = useState(() => getBest(game.id))
  const hold = useRef<number | undefined>(undefined)

  const found = useMemo(() => new Set(run.splits.map((s) => s.id)), [run.splits])
  const finished = run.status === 'complete' || run.status === 'gaveUp'
  const target = pickTarget?.(found)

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
      if (!id || found.has(id)) return
      if (target !== undefined) {
        if (id === target) lockIn(id)
      } else if (startsAnotherName(index, text, found)) {
        hold.current = window.setTimeout(() => lockIn(id), PREFIX_HOLD_MS)
      } else {
        lockIn(id)
      }
    },
    [finished, found, index, lockIn, run.status, target],
  )

  /** Enter locks in an answer that was waiting on a longer name; returns whether it counted. */
  const submit = useCallback((): boolean => {
    const id = matchAnswer(index, typed)
    if (!id || found.has(id) || (target !== undefined && id !== target)) return false
    lockIn(id)
    return true
  }, [found, index, lockIn, target, typed])

  const giveUp = useCallback(() => {
    clearHold()
    dispatch({ type: 'giveUp', now: performance.now() })
  }, [])

  const restart = useCallback(() => {
    clearHold()
    setTyped('')
    setBestBefore(getBest(game.id))
    dispatch({ type: 'reset', total: game.places.length })
  }, [game])

  useEffect(() => clearHold, [])

  const finalTime = run.status === 'complete' ? elapsed(run, 0) : undefined
  const newBest = finalTime !== undefined && (bestBefore === undefined || finalTime < bestBefore)
  const best = newBest ? finalTime : bestBefore

  useEffect(() => {
    if (finalTime !== undefined) recordRun(game.id, finalTime)
  }, [game.id, finalTime])

  return { run, typed, found, finished, target, best, newBest, type, submit, giveUp, restart }
}

/** Milliseconds on the run clock, ticking every frame while the run is live. */
export function useClock(run: ReturnType<typeof useRun>['run']): number {
  const [now, setNow] = useState(() => performance.now())
  useEffect(() => {
    if (run.status !== 'running') return
    let frame = requestAnimationFrame(function tick(t) {
      setNow(t)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [run.status])
  return elapsed(run, now)
}
