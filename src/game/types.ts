/** One thing the player has to name: a state, a country, a flag. */
export interface Place {
  id: string
  name: string
  /** Other names that also count, e.g. "Ivory Coast" for Côte d'Ivoire. */
  aliases?: string[]
}

export type GameKind = 'map' | 'flags'

/** A complete set the player has to name, start to finish. */
export interface GameDefinition {
  id: string
  title: string
  /** Shelf on the hub this game sits on. */
  group: string
  kind: GameKind
  places: Place[]
}
