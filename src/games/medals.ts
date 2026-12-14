import { levels, type Level } from '../game/modes'
import { medalsOf, type Medal } from '../game/records'
import { sortRecord } from '../game/sort'
import type { GameDefinition } from '../game/types'
import { isWhole, regionsOf } from '.'

/**
 * Round-based games (sorting, puzzles) have no levels, so their medals come from rounds:
 * bronze for finishing one, silver for 70% right, gold for a perfect round, star for three.
 */
function roundMedals(g: GameDefinition, count: number): Set<Medal> {
  const { rounds, best, perfect } = sortRecord(g.id)
  const medals = new Set<Medal>()
  if (rounds > 0) medals.add('easy')
  if (best >= Math.ceil(count * 0.7)) medals.add('normal')
  if (perfect > 0) medals.add('hard')
  if (perfect >= 3) medals.add('star')
  return medals
}

/** Ear training has levels: a medal for 70% right on each, and a star for a perfect round on Hard. */
function tuningMedals(g: GameDefinition, count: number): Set<Medal> {
  const medals = new Set<Medal>()
  for (const { id } of levels) if (sortRecord(`${g.id}-${id}`).best >= Math.ceil(count * 0.7)) medals.add(id)
  if (sortRecord(`${g.id}-hard`).perfect > 0) medals.add('star')
  return medals
}

const own = (g: GameDefinition) =>
  g.board.kind === 'sort' || g.board.kind === 'puzzles'
    ? roundMedals(g, g.board.count)
    : g.board.kind === 'tuning'
      ? tuningMedals(g, g.board.count)
      : medalsOf(g.id, g.places.length)

/** A family's World game and its continents, or nothing for a game on its own. */
function familyOf(game: GameDefinition) {
  const regions = regionsOf(game)
  const world = regions.find(isWhole)
  if (!world || regions.length < 2) return undefined
  return { world, parts: regions.filter((g) => g !== world) }
}

/**
 * The medals a game shows. In a regional family the World tops everything: a
 * World medal counts for every continent, and a medal on every continent
 * counts for the World.
 */
export function medalsFor(game: GameDefinition): Set<Medal> {
  const medals = own(game)
  const family = familyOf(game)
  if (!family) return medals
  const world = own(family.world)
  if (game !== family.world) {
    for (const m of world) medals.add(m)
    return medals
  }
  for (const { id } of levels) if (family.parts.every((g) => own(g).has(id))) medals.add(id)
  return medals
}

/** How many parts (continents, generations) have a level's medal, the whole counting for all; undefined outside a family. */
export function coverageFor(game: GameDefinition, level: Level): { done: number; of: number } | undefined {
  const family = familyOf(game)
  if (!family) return undefined
  const of = family.parts.length
  if (own(family.world).has(level)) return { done: of, of }
  return { done: family.parts.filter((g) => own(g).has(level)).length, of }
}
