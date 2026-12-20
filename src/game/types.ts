import type { Feature, FeatureCollection, Geometry } from 'geojson'
import type { Camera, ModelPart } from '../model3d/renderer'
import type { Mode } from './modes'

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
  shapes: { id: string; d?: string; marker?: [number, number]; ring?: [number, number, number] }[]
  /** Radius of marker dots in frame units; defaults to a 160th of the width. */
  markerRadius?: number
  /** Width of the main map when insets take a column to its right; defaults to the full width. */
  mapWidth?: number
  /** Magnified boxes for crowded areas, with their own findable shapes. */
  insets?: Inset[]
  /** Land that is drawn for context but is not part of the set. */
  context?: string
  /** Keep the context land on a blank map, so named places light up on the world rather than nothing. */
  keepContext?: boolean
  /** The one place the set is about, drawn highlighted over the context, e.g. the country whose neighbours you name. */
  focus?: string
  /** Draw the context over the findable shapes, e.g. land over seas so coasts stay crisp. */
  contextOnTop?: boolean
  /** Draw open shapes brighter, for thin areas (e.g. mountain ranges) that must stand out from the land around them. */
  bright?: boolean
  /** Lines drawn over everything and never clickable, e.g. constellation stick figures. */
  lines?: string
  /** Draw the map as a night sky: the sphere's outline, its stars, and each place's figure coloured by its state. */
  sky?: SkyData
}

export interface SkyData {
  /** Outline of the whole sky, filled as the backdrop. */
  outline: string
  /**
   * Stars batched by size and colour, faintest first. Each path is a run of
   * dots (zero-length round-capped lines), so `r` is a radius in screen pixels
   * and stars keep their size as the map zooms.
   */
  stars: { r: number; color: string; d: string }[]
  /** Each place's stick figure, drawn over the stars. */
  figures: { id: string; d: string }[]
}

/**
 * The same places on a globe, unprojected: GeoJSON in degrees, drawn with an
 * orthographic projection the player can spin and zoom.
 */
export interface GlobeData {
  /** A place's area; tiny ones also get a dot at `marker` ([longitude, latitude]). Places with no area are a dot alone. */
  shapes: { id: string; area?: Feature | Geometry; marker?: [number, number] }[]
  /** Land drawn for context, not part of the set. */
  context?: Feature | FeatureCollection | Geometry
  contextOnTop?: boolean
  bright?: boolean
  /** Where the globe faces when it opens, [longitude, latitude]. */
  center: [number, number]
}

/** A complete set the player has to name, start to finish. */
export interface GameDefinition {
  id: string
  title: string
  /** Shelf on the hub this game sits on. */
  group: string
  /**
   * One region of a family of games (Countries, Capitals, Flags): the hub
   * shows the family once and the game page lets you switch region.
   */
  region?: {
    family: string
    label: string
    /** The game holding the whole family (World, All); unset means a label of "World" marks it. */
    whole?: boolean
    /** What one part of the family is called: "continent" unless given. */
    unit?: string
    /** How the game page names one part in a sentence, e.g. "the neighbours of France"; the label alone unless given. */
    phrase?: string
    /** Play the family one game after another in a shuffled order, with no picker. */
    tour?: boolean
  }
  /** What the input asks for, e.g. "state" → "Type a state". */
  noun: string
  places: Place[]
  /** Name this many of the places, any of them, rather than all; e.g. 5 countries starting with B. */
  goal?: number
  board: Board
}

/** How many names finish a run: the game's goal, or every place. */
export const goalOf = (game: GameDefinition) => Math.min(game.goal ?? game.places.length, game.places.length)

/** A simple line drawing for a puzzle, in a box `size` units across: shapes, then labels on top. */
export interface Figure {
  size: [number, number]
  /** Closed shapes, as their corners. */
  polygons?: [number, number][][]
  lines?: [number, number, number, number][]
  circles?: [number, number, number][]
  /** Dots, e.g. a circle's centre. */
  dots?: [number, number][]
  /** Right-angle marks at a corner, given as the corner and the two points it turns between. */
  rightAngles?: [[number, number], [number, number], [number, number]][]
  labels?: [number, number, string][]
}

/** One worked problem with a single answer. */
export interface Puzzle {
  id: string
  /** The question, in a sentence or two. */
  prompt: string
  figure?: Figure
  /** Every answer that counts, e.g. ["70"]; units and spaces are ignored when checking. */
  answers: string[]
  /** How to get there, shown after answering. */
  why: string
}

/** One thing to put in order, e.g. a city sorted by latitude. */
export interface SortItem {
  id: string
  name: string
  /** Shown beside the name, e.g. a country's flag. */
  flag?: string
  value: number
  /** Where it is, [longitude, latitude], to mark it on a map after the round. */
  at?: [number, number]
}

/** A 3D model to turn around, made of named parts. */
export interface ModelData {
  parts: ModelPart[]
  /** Outer parts that the see-through and deep views fade or hide, to show what is inside. */
  shell: ReadonlySet<string>
  /** Where the camera starts. */
  camera: Camera
}

/** What the player watches fill in: a map, a wall of flags, a numbered gallery of pictures, a table of cells, or a 3D model. */
export type Board =
  | {
      kind: 'map'
      load: () => Promise<MapData>
      /** The modes offered, first as the default; otherwise worked out from the board. */
      modes?: Mode[]
      /** Offer a globe view beside the flat map. */
      globe?: () => Promise<GlobeData>
      /**
       * Offer Outline mode: each place's shape shown on its own, to name from
       * four. `load` gives each place's outline paths; `region` groups places
       * so the wrong options come from nearby.
       */
      outlines?: { load: () => Promise<Map<string, string[]>>; region?: (id: string) => string }
    }
  | {
      kind: 'flags'
      flagUrl: (id: string) => string
      /** Loads what flagUrl draws from, for pictures built from data too big for the first page load. */
      ready?: () => Promise<void>
      /** What each picture is called, e.g. "outline"; "flag" unless given. */
      item?: string
      /** Which region a flag belongs to; multiple choice prefers wrong answers from the same one. */
      region?: (id: string) => string
    }
  | {
      kind: 'gallery'
      /** Picture for a place, shown as a silhouette until it is named. */
      imageUrl: (id: string) => string
      /** Short label on each slot, e.g. "#025". */
      label: (id: string) => string
      /** Easy shows each picture, Normal its silhouette, Hard nothing; otherwise silhouettes until Hard. */
      picturesByLevel?: boolean
      /** Photos can't be shown as silhouettes, so Easy and Normal both show them and Hard shows none. */
      photos?: boolean
    }
  | {
      kind: 'table'
      /** Columns in the grid; each place says where it sits. */
      columns: number
      /** Cell width over height; 1 (square) unless given, wider for long names. */
      aspect?: number
      /** A short gap below this row, e.g. above the lanthanides and actinides. */
      spacerAfter?: number
      /** A place's 1-based grid position, the short label shown before it is named, and its number. */
      cell: (id: string) => { row: number; col: number; label: string; number: string }
    }
  | {
      kind: 'sort'
      /** How many items a round deals. */
      count: number
      /** What the top and bottom of the order are called, e.g. North and South. */
      ends: [string, string]
      /** Everything a round can deal, each with the value it sorts by (highest first). */
      items: SortItem[]
      /** Items in one round must differ by at least this much, so no pair is a coin toss. */
      minGap: number
      /** Show each value after a round, e.g. a latitude as "41.9° N". */
      format: (value: number) => string
    }
  | {
      kind: 'tuning'
      /** How many groups a round plays. */
      count: number
    }
  | {
      kind: 'puzzles'
      /** How many puzzles a round deals. */
      count: number
      puzzles: Puzzle[]
    }
  | {
      kind: 'model'
      load: () => Promise<ModelData>
    }

/** A magnified view of a crowded area, drawn in a box over the main map. */
export interface Inset {
  label: string
  /** [x, y, width, height] in the map's frame units. */
  box: [number, number, number, number]
  /** Outline of the inset's area on the main map, so you can see where it is. */
  source?: string
  shapes: MapData['shapes']
  context?: string
}
