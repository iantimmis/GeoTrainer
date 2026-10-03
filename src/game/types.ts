/** One thing the player has to name: a state, a country, a flag. */
export interface Place {
  id: string
  name: string
  /** Other names that also count, e.g. "Ivory Coast" for Côte d'Ivoire. */
  aliases?: string[]
}

/** A pre-projected map: one SVG path per place, in a width × height frame. */
export interface MapData {
  width: number
  height: number
  shapes: { id: string; d: string }[]
  /** Land that is drawn for context but is not part of the set. */
  context?: string
}

/** A complete set the player has to name, start to finish. */
export interface GameDefinition {
  id: string
  title: string
  /** Shelf on the hub this game sits on. */
  group: string
  /** What the input asks for, e.g. "state" → "Type a state". */
  noun: string
  places: Place[]
  loadMap: () => Promise<MapData>
}
