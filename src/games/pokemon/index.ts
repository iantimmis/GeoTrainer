import type { GameDefinition } from '../../game/types'
import { allPokemon, generations, pokemonAliases } from './names'

const dex = (id: string) => `#${id.padStart(id.length > 3 ? 4 : 3, '0')}`

/** Sprites are loaded from the PokeAPI sprites repository rather than shipped with the site. */
const spriteUrl = (id: string) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`

const board = { kind: 'gallery', imageUrl: spriteUrl, label: dex, picturesByLevel: true } as const

const placesFrom = (first: number, last: number) =>
  allPokemon.slice(first - 1, last).map((name, i) => ({ id: String(first + i), name, aliases: pokemonAliases[name] }))

/** Every Pokémon, and each generation on its own. Generation 1 keeps the old game's id, so its bests carry over. */
export const pokemonGames: GameDefinition[] = [
  {
    id: 'pokemon-all',
    title: 'Every Pokémon',
    group: 'Pop culture',
    region: { family: 'Pokémon', label: 'All', whole: true, unit: 'generation' },
    noun: 'Pokémon',
    places: placesFrom(1, allPokemon.length),
    board,
  },
  ...generations.map(({ gen, region, last }, i): GameDefinition => ({
    id: gen === 1 ? 'pokemon-151' : `pokemon-gen-${gen}`,
    title: `Generation ${gen} Pokémon (${region})`,
    group: 'Pop culture',
    region: { family: 'Pokémon', label: `Gen ${gen}`, unit: 'generation' },
    noun: 'Pokémon',
    places: placesFrom(i === 0 ? 1 : generations[i - 1].last + 1, last),
    board,
  })),
]
