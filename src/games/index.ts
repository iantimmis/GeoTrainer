import type { GameDefinition } from '../game/types'
import { usStatesGame } from './us-states'

/** Shelves on the hub, in display order. */
export const groups = ['United States', 'Countries', 'Flags'] as const

export const games: GameDefinition[] = [usStatesGame]

export function findGame(id: string): GameDefinition | undefined {
  return games.find((g) => g.id === id)
}
