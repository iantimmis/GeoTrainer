import type { GameDefinition } from '../game/types'
import { boneGames } from './bones'
import { capitalGames } from './capitals'
import { constellationGames } from './constellations'
import { countryGames } from './countries'
import { elementGames } from './elements'
import { flagGames } from './flags'
import { languageGames } from './languages'
import { mountainGames } from './mountains'
import { muscleGames } from './muscles'
import { planetGames } from './planets'
import { pokemonGames } from './pokemon'
import { presidentGames } from './presidents'
import { seaGames } from './seas'
import { usStatesGame } from './us-states'

/** Genres, the shelves on the hub, in display order. */
export const groups = ['Geography', 'History', 'Science', 'Human body', 'Pop culture'] as const

export const games: GameDefinition[] = [
  usStatesGame,
  ...presidentGames,
  ...countryGames,
  ...languageGames,
  ...capitalGames,
  ...flagGames,
  ...seaGames,
  ...mountainGames,
  ...pokemonGames,
  ...elementGames,
  ...boneGames,
  ...muscleGames,
  ...planetGames,
  ...constellationGames,
]

export function findGame(id: string): GameDefinition | undefined {
  return games.find((g) => g.id === id)
}

/** The other regions of a game's family, World first, or just the game itself. */
export function regionsOf(game: GameDefinition): GameDefinition[] {
  if (!game.region) return [game]
  const family = games.filter((g) => g.region?.family === game.region?.family)
  return [...family.filter((g) => g.region?.label === 'World'), ...family.filter((g) => g.region?.label !== 'World')]
}
