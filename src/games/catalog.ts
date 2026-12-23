import { goalOf, type GameDefinition } from '../game/types'
import entries from './catalog.json'

/**
 * What the home page and medals need to know about a game, without its places
 * or drawings: the full definitions load only when a game opens. catalog.json is
 * written by `pnpm catalog`, and a test fails if it falls out of step.
 */
export interface GameMeta {
  id: string
  title: string
  group: string
  noun: string
  region?: GameDefinition['region']
  /** How many places the game has. */
  count: number
  /** How many names finish a run. */
  goal: number
  board: { kind: GameDefinition['board']['kind']; item?: string; rounds?: number }
}

export function metaOf(game: GameDefinition): GameMeta {
  const { board } = game
  return {
    id: game.id,
    title: game.title,
    group: game.group,
    noun: game.noun,
    ...(game.region && { region: game.region }),
    count: game.places.length,
    goal: goalOf(game),
    board: {
      kind: board.kind,
      ...(board.kind === 'flags' && board.item && { item: board.item }),
      ...((board.kind === 'sort' || board.kind === 'puzzles' || board.kind === 'tuning') && { rounds: board.count }),
    },
  }
}

export const catalog = entries as GameMeta[]

/** Genres, the shelves on the hub, in display order. */
export const groups = ['Geography', 'History', 'Science', 'Math', 'Music', 'Human body', 'Pop culture'] as const

type HasRegion = { region?: GameDefinition['region'] }

/** Whether a game is the whole of its family: the World, or All. */
export const isWhole = (game: HasRegion) => !!game.region && (game.region.whole ?? game.region.label === 'World')

/** The other regions of a game's family in `list`, the whole first, or just the game itself. */
export function regionsIn<T extends HasRegion>(list: T[], game: T): T[] {
  if (!game.region) return [game]
  const family = list.filter((g) => g.region?.family === game.region?.family)
  return [...family.filter(isWhole), ...family.filter((g) => !isWhole(g))]
}

/** What one part of a game's family is called, e.g. "continent" or "generation". */
export const unitIn = <T extends HasRegion>(list: T[], game: T) =>
  regionsIn(list, game).find((g) => g.region?.unit)?.region?.unit ?? 'continent'

export const findMeta = (id: string) => catalog.find((g) => g.id === id)
export const regionsOfMeta = (game: GameMeta) => regionsIn(catalog, game)
export const unitOfMeta = (game: GameMeta) => unitIn(catalog, game)
