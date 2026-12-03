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

/** Shelves on the geography hub, in display order. */
export const groups = ['United States', 'Countries', 'Capitals', 'Flags', 'Seas', 'Mountains'] as const

/** Shelves on the More games page: same modes and scoring, outside geography. */
export const moreGroups = ['Pokémon', 'Science'] as const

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

export function isMoreGame(game: GameDefinition): boolean {
  return (moreGroups as readonly string[]).includes(game.group)
}

/** The other regions of a game's family, World first, or just the game itself. */
export function regionsOf(game: GameDefinition): GameDefinition[] {
  if (!game.region) return [game]
  const family = games.filter((g) => g.region?.family === game.region?.family)
  return [...family.filter((g) => g.region?.label === 'World'), ...family.filter((g) => g.region?.label !== 'World')]
}
