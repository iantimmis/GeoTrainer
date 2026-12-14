import type { Level } from './modes'

/** How far out of tune the odd player is, in cents (hundredths of a semitone), at each level. */
export const CENTS: Record<Level, number> = { easy: 40, normal: 20, hard: 10 }

/** Players in a group, all playing the same note but one. */
export const PLAYERS = 4

export interface TuningQuestion {
  /** The note the group plays, in hertz. */
  pitch: number
  /** Which player (0 to 3) is out of tune. */
  odd: number
  /** How far out: below zero is flat, above is sharp. */
  cents: number
}

/** A note somewhere in a violin's middle range, from G3 to A5, on the equal-tempered scale. */
function note(random: () => number): number {
  const semitones = Math.floor(random() * 27) - 14 // G3 is 14 below A4, A5 is 12 above.
  return 440 * 2 ** (semitones / 12)
}

export function makeQuestion(level: Level, random = Math.random): TuningQuestion {
  return {
    pitch: note(random),
    odd: Math.floor(random() * PLAYERS),
    cents: CENTS[level] * (random() < 0.5 ? -1 : 1),
  }
}

/** The pitch each player plays. */
export const pitchOf = (q: TuningQuestion, player: number) =>
  player === q.odd ? q.pitch * 2 ** (q.cents / 1200) : q.pitch

/** "15 cents flat". */
export const describeOff = (cents: number) => `${Math.abs(cents)} cents ${cents < 0 ? 'flat' : 'sharp'}`
