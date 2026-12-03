import type { GameDefinition } from '../../game/types'
import { kantoPokemon, pokemonAliases } from './names'

const dex = (id: string) => `#${id.padStart(3, '0')}`

/** Sprites are loaded from the PokeAPI sprites repository rather than shipped with the site. */
const spriteUrl = (id: string) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`

export const pokemonGames: GameDefinition[] = [
  {
    id: 'pokemon-151',
    title: 'The original 151 Pokémon',
    group: 'Pop culture',
    noun: 'Pokémon',
    places: kantoPokemon.map((name, i) => ({ id: String(i + 1), name, aliases: pokemonAliases[name] })),
    board: { kind: 'gallery', imageUrl: spriteUrl, label: dex },
  },
]
