import { normalize } from './normalize'
import type { Place } from './types'

export type AnswerIndex = Map<string, string>

/** Map every accepted spelling of every place to that place's id. */
export function buildAnswerIndex(places: Place[]): AnswerIndex {
  const index: AnswerIndex = new Map()
  for (const place of places) {
    for (const name of [place.name, ...(place.aliases ?? [])]) {
      const key = normalize(name)
      const existing = index.get(key)
      if (existing && existing !== place.id) {
        throw new Error(`"${name}" is ambiguous between ${existing} and ${place.id}`)
      }
      index.set(key, place.id)
    }
  }
  return index
}

/** The id the typed text names, or undefined while it names nothing yet. */
export function matchAnswer(index: AnswerIndex, typed: string): string | undefined {
  return index.get(normalize(typed))
}
