import { levels, type Level } from '../game/modes'
import { medalsOf, type Medal } from '../game/records'
import type { GameDefinition } from '../game/types'
import { regionsOf } from '.'

const own = (g: GameDefinition) => medalsOf(g.id, g.places.length)

/** A family's World game and its continents, or nothing for a game on its own. */
function familyOf(game: GameDefinition) {
  const regions = regionsOf(game)
  const world = regions.find((g) => g.region?.label === 'World')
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

/** How many continents have a level's medal, World counting for all of them; undefined outside a family. */
export function coverageFor(game: GameDefinition, level: Level): { done: number; of: number } | undefined {
  const family = familyOf(game)
  if (!family) return undefined
  const of = family.parts.length
  if (own(family.world).has(level)) return { done: of, of }
  return { done: family.parts.filter((g) => own(g).has(level)).length, of }
}
