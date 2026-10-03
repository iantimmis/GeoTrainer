/** One thing the player has to name: a state, a country, a flag. */
export interface Place {
  id: string
  name: string
  /** Other names that also count, e.g. "Ivory Coast" for Côte d'Ivoire. */
  aliases?: string[]
  /** What the answer belongs to, shown beside it, e.g. "France" for Paris. */
  hint?: string
}

/**
 * A pre-projected map in a width × height frame. A place may have several
 * shapes; places too small to see get a marker dot at the given point.
 */
export interface MapData {
  width: number
  height: number
  shapes: { id: string; d?: string; marker?: [number, number] }[]
  /** Radius of marker dots in frame units; defaults to a 160th of the width. */
  markerRadius?: number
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
  board: Board
}

/** What the player watches fill in: a map, or a wall of flags. */
export type Board = { kind: 'map'; load: () => Promise<MapData> } | { kind: 'flags'; flagUrl: (id: string) => string }
