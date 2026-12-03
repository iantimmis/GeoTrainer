/** How the player answers. */
export type Mode = 'type' | 'click' | 'drag' | 'choice' | 'outline'

/** How forgiving a run is. */
export type Level = 'easy' | 'normal' | 'hard'

export const modes: { id: Mode; label: string; blurb: string }[] = [
  { id: 'type', label: 'Type', blurb: 'Type every name you know, in any order.' },
  { id: 'click', label: 'Click', blurb: 'A name comes up; click where it is.' },
  { id: 'drag', label: 'Drag', blurb: 'Drag each name onto its place.' },
  { id: 'choice', label: 'Choice', blurb: 'A flag comes up; pick its country from four.' },
  { id: 'outline', label: 'Outline', blurb: 'An outline comes up on its own; pick its name from four.' },
]

/** Modes that are playable today; the rest are still being built. */
export const playableModes: Mode[] = ['type', 'click', 'drag', 'choice', 'outline']

/**
 * Multiple choice needs one thing to show at a time: a flag (Choice), or a
 * shape cut out of a map that opts in, like countries (Outline).
 */
export function modesFor(board: { kind: string; outlines?: unknown }): Mode[] {
  return playableModes.filter(
    (m) => (m !== 'choice' || board.kind === 'flags') && (m !== 'outline' || (board.kind === 'map' && !!board.outlines)),
  )
}

export const levels: { id: Level; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'normal', label: 'Normal' },
  { id: 'hard', label: 'Hard' },
]

/** One-line summary of a level's rules, for the picker. */
export function describeLevel(level: Level): string {
  switch (level) {
    case 'easy':
      return 'No time limit. Unlimited tries.'
    case 'normal':
      return '8 seconds a place. 3 tries each.'
    case 'hard':
      return '4 seconds a place. 1 try. No borders.'
  }
}

export interface Rules {
  /** Countdown length; undefined means the clock just counts up. */
  timeLimitMs?: number
  /** Wrong clicks or drops allowed on one place before it is given away. */
  triesPerPlace: number
  /** Whether borders between places are drawn on map boards. */
  borders: boolean
}

/**
 * Easy: no clock pressure, unlimited tries, borders shown.
 * Normal: 8 seconds a place, 3 tries, borders shown.
 * Hard: 4 seconds a place, 1 try, no borders.
 */
export function rulesFor(level: Level, placeCount: number): Rules {
  switch (level) {
    case 'easy':
      return { triesPerPlace: Infinity, borders: true }
    case 'normal':
      return { timeLimitMs: placeCount * 8_000, triesPerPlace: 3, borders: true }
    case 'hard':
      return { timeLimitMs: placeCount * 4_000, triesPerPlace: 1, borders: false }
  }
}

export function isMode(value: string | undefined): value is Mode {
  return modes.some((m) => m.id === value)
}

export function isLevel(value: string | undefined): value is Level {
  return levels.some((l) => l.id === value)
}
