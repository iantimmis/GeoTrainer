import type { GameDefinition } from '../game/types'
import { capitalGames } from './capitals'
import { countryGames } from './countries'
import { flagGames } from './flags'
import { usStatesGame } from './us-states'

/** Shelves on the hub, in display order. */
export const groups = ['United States', 'Countries', 'Capitals', 'Flags'] as const

export const games: GameDefinition[] = [usStatesGame, ...countryGames, ...capitalGames, ...flagGames]

export function findGame(id: string): GameDefinition | undefined {
  return games.find((g) => g.id === id)
}
