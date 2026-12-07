import { expect, it } from 'vitest'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { nervePlaces, nerves } from './nerves'

it('lists the twelve nerves in order', () => {
  expect(nerves.map(([numeral]) => numeral)).toEqual([
    'I',
    'II',
    'III',
    'IV',
    'V',
    'VI',
    'VII',
    'VIII',
    'IX',
    'X',
    'XI',
    'XII',
  ])
})

it('accepts names with or without "nerve"', () => {
  const index = buildAnswerIndex(nervePlaces)
  expect(matchAnswer(index, 'vagus')).toBe('vagus')
  expect(matchAnswer(index, 'optic nerve')).toBe('optic')
  expect(matchAnswer(index, 'auditory nerve')).toBe('vestibulocochlear')
})
