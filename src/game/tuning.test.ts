import { expect, it } from 'vitest'
import { CENTS, describeOff, makeQuestion, pitchOf } from './tuning'

it('puts exactly one player out of tune by the level’s amount', () => {
  for (let i = 0; i < 50; i++) {
    const q = makeQuestion('normal')
    const pitches = [0, 1, 2, 3].map((p) => pitchOf(q, p))
    expect(new Set(pitches).size).toBe(2)
    const off = 1200 * Math.log2(pitches[q.odd] / q.pitch)
    expect(Math.abs(Math.abs(off) - CENTS.normal)).toBeLessThan(1e-9)
  }
})

it('keeps notes in a violin’s middle range', () => {
  for (let i = 0; i < 100; i++) {
    const { pitch } = makeQuestion('easy')
    expect(pitch).toBeGreaterThan(190)
    expect(pitch).toBeLessThan(900)
  }
})

it('says which way a note is off', () => {
  expect(describeOff(-15)).toBe('15 cents flat')
  expect(describeOff(20)).toBe('20 cents sharp')
})
