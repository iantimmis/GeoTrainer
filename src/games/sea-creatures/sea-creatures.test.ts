import { expect, it } from 'vitest'
import pictures from '../../data/sea-creatures.json'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { creatures } from './creatures'

it('has a picture for every creature', () => {
  expect(Object.keys(pictures).sort()).toEqual(creatures.map((c) => c.id).sort())
})

it('accepts everyday names', () => {
  const index = buildAnswerIndex(creatures)
  expect(matchAnswer(index, 'nemo')).toBe('clownfish')
  expect(matchAnswer(index, 'dory')).toBe('blue-tang')
  expect(matchAnswer(index, 'killer whale')).toBe('orca')
  expect(matchAnswer(index, 'sea star')).toBe('starfish')
})
