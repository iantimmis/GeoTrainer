/** How the player answers. */
export type Mode = 'type' | 'click' | 'drag' | 'choice' | 'outline' | 'recall' | 'blank'

/** How forgiving a run is. */
export type Level = 'easy' | 'normal' | 'hard'

export const modes: { id: Mode; label: string; blurb: string }[] = [
  { id: 'type', label: 'Type', blurb: 'Type every name you know, in any order.' },
  { id: 'click', label: 'Click', blurb: 'A name comes up; click where it is.' },
  { id: 'drag', label: 'Drag', blurb: 'Drag each name onto its place.' },
  { id: 'choice', label: 'Choice', blurb: 'A flag comes up; pick its country from four.' },
  { id: 'outline', label: 'Outline', blurb: 'An outline comes up on its own; pick its name from four.' },
  { id: 'recall', label: 'No map', blurb: 'No map at all: type every name from memory.' },
  { id: 'blank', label: 'Blank map', blurb: 'The map starts empty; each shape appears as you name it.' },
]

/** Modes that are playable today; the rest are still being built. */
export const playableModes: Mode[] = ['type', 'click', 'drag', 'choice', 'outline', 'recall', 'blank']

/** Modes where the player types names rather than clicking, dragging or picking. */
export const isTyped = (mode: Mode) => mode === 'type' || mode === 'recall' || mode === 'blank'

/**
 * Multiple choice needs one thing to show at a time: a flag (Choice), or a
 * shape cut out of a map that opts in, like countries (Outline). Countries
 * also offer No map, a pure recall test, and Blank map, where shapes only
 * appear once named.
 */
export function modesFor(board: { kind: string; outlines?: unknown; modes?: Mode[] }): Mode[] {
  if (board.modes) return board.modes
  const countries = board.kind === 'map' && !!board.outlines
  return playableModes.filter(
    (m) =>
      (m !== 'choice' || board.kind === 'flags') && ((m !== 'outline' && m !== 'recall' && m !== 'blank') || countries),
  )
}

export const levels: { id: Level; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'normal', label: 'Normal' },
  { id: 'hard', label: 'Hard' },
]

/** Multiple choice gives one pick a question at every level: with four options, more would give the answer away. */
const isMultipleChoice = (mode?: Mode) => mode === 'choice' || mode === 'outline'

/** One-line summary of a level's rules in a mode, for the picker. */
/**
 * A level's rules in a sentence or two; `pictures` is for galleries that show
 * more on easier levels, and 'photos' for ones whose pictures can't be silhouetted.
 */
export function describeLevel(level: Level, mode?: Mode, pictures: boolean | 'photos' = false): string {
  const middle = pictures === 'photos' ? 'Pictures shown.' : 'Silhouettes only.'
  const shown = pictures ? ` ${{ easy: 'Pictures shown.', normal: middle, hard: 'No pictures.' }[level]}` : ''
  // Typing has no wrong answers to count, so typed modes say nothing about tries.
  const tries = mode && isTyped(mode) ? '' : isMultipleChoice(mode) || level === 'hard' ? ' 1 try.' : ' 3 tries each.'
  switch (level) {
    case 'easy':
      return `No time limit.${tries}${shown}`
    case 'normal':
      return `8 seconds a place.${tries}${shown}`
    case 'hard':
      return `4 seconds a place.${tries}${pictures ? shown : mode === 'recall' ? '' : ' No borders.'}`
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
 * Easy: no clock pressure, 3 tries, borders shown.
 * Choice and Outline allow 1 try at every level.
 * Normal: 8 seconds a place, 3 tries, borders shown.
 * Hard: 4 seconds a place, 1 try, no borders.
 */
export function rulesFor(level: Level, placeCount: number, mode?: Mode): Rules {
  const tries = isMultipleChoice(mode) ? 1 : 3
  switch (level) {
    case 'easy':
      return { triesPerPlace: tries, borders: true }
    case 'normal':
      return { timeLimitMs: placeCount * 8_000, triesPerPlace: tries, borders: true }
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
