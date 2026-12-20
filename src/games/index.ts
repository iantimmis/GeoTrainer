import type { GameDefinition } from '../game/types'
import { australiaGames } from './australia'
import { ukGames } from './uk'
import { islandGames } from './islands'
import { islandShapeGames } from './island-shapes'
import { currencyGames } from './currencies'
import { caribbeanGames } from './caribbean'
import { seaCreatureGames } from './sea-creatures'
import { boneGames } from './bones'
import { canadaGames } from './canada'
import { brainGames } from './brain'
import { brain3dGames } from './brain3d'
import { borderGames } from './borders'
import { borderMapGames } from './border-maps'
import { capitalGames } from './capitals'
import { citySortGames } from './city-sort'
import { combinedGames } from './combined'
import { cellGames } from './cell'
import { cloudGames } from './clouds'
import { constellationGames } from './constellations'
import { countryGames } from './countries'
import { dinosaurGames } from './dinosaurs'
import { earGames } from './ear'
import { elementGames } from './elements'
import { flagGames } from './flags'
import { mathGames } from './math'
import { pixelOutlineGames } from './pixel-outlines'
import { languageGames } from './languages'
import { letterGames } from './letters'
import { mexicoGames } from './mexico'
import { mountainGames } from './mountains'
import { muscleGames } from './muscles'
import { organGames } from './organs'
import { planetGames } from './planets'
import { pokemonGames } from './pokemon'
import { presidentGames } from './presidents'
import { dynastyGames } from './dynasties'
import { rockGames } from './rocks'
import { seaGames } from './seas'
import { teethGames } from './teeth'
import { usStatesGame } from './us-states'

/** Genres, the shelves on the hub, in display order. */
export const groups = ['Geography', 'History', 'Science', 'Math', 'Music', 'Human body', 'Pop culture'] as const

export const games: GameDefinition[] = [
  usStatesGame,
  ...presidentGames,
  ...dynastyGames,
  ...countryGames,
  ...canadaGames,
  ...mexicoGames,
  ...australiaGames,
  ...ukGames,
  ...caribbeanGames,
  ...islandGames,
  ...islandShapeGames,
  ...languageGames,
  ...currencyGames,
  ...borderGames,
  ...letterGames,
  ...combinedGames,
  ...borderMapGames,
  ...citySortGames,
  ...capitalGames,
  ...flagGames,
  ...pixelOutlineGames,
  ...seaGames,
  ...mountainGames,
  ...pokemonGames,
  ...elementGames,
  ...boneGames,
  ...muscleGames,
  ...organGames,
  ...brain3dGames,
  ...brainGames,
  ...teethGames,
  ...planetGames,
  ...cellGames,
  ...dinosaurGames,
  ...cloudGames,
  ...rockGames,
  ...seaCreatureGames,
  ...constellationGames,
  ...mathGames,
  ...earGames,
]

export function findGame(id: string): GameDefinition | undefined {
  return games.find((g) => g.id === id)
}

/** Whether a game is the whole of its family: the World, or All. */
export const isWhole = (game: GameDefinition) => !!game.region && (game.region.whole ?? game.region.label === 'World')

/** What one part of a game's family is called, e.g. "continent" or "generation". */
export const unitOf = (game: GameDefinition) => regionsOf(game).find((g) => g.region?.unit)?.region?.unit ?? 'continent'

/** The other regions of a game's family, the whole first, or just the game itself. */
export function regionsOf(game: GameDefinition): GameDefinition[] {
  if (!game.region) return [game]
  const family = games.filter((g) => g.region?.family === game.region?.family)
  return [...family.filter(isWhole), ...family.filter((g) => !isWhole(g))]
}
