import type { Puzzle } from './types'

/** Words and symbols that don't change an answer: units, degree signs, "x =". */
const NOISE = /°|degrees?|cm|units?|square|sq|years?|days?|^[a-z]\s*=/g

/** An answer as a number where it can be read as one (including fractions like 3/4), else as tidy text. */
function value(answer: string): number | string {
  const tidy = answer.trim().toLowerCase().replace(NOISE, '').replace(/\s+/g, '').replace(/,/g, '')
  const fraction = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(tidy)
  if (fraction) return Number(fraction[1]) / Number(fraction[2])
  return tidy !== '' && !Number.isNaN(Number(tidy)) ? Number(tidy) : tidy
}

/** Whether a typed answer matches one of the puzzle's answers. */
export function isRight(puzzle: Puzzle, typed: string): boolean {
  const mine = value(typed)
  if (mine === '') return false
  return puzzle.answers.some((a) => {
    const theirs = value(a)
    return typeof mine === 'number' && typeof theirs === 'number' ? Math.abs(mine - theirs) < 1e-9 : mine === theirs
  })
}

/** A round: `count` puzzles in a random order, none repeated. */
export function dealPuzzles(puzzles: Puzzle[], count: number, random = Math.random): Puzzle[] {
  const pool = puzzles.slice()
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}
