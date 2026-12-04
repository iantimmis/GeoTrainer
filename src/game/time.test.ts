import { expect, it } from 'vitest'
import { formatRecord, formatTime } from './time'

it('formats like a speedrun timer', () => {
  expect(formatTime(0)).toBe('0.00')
  expect(formatTime(7040)).toBe('7.04')
  expect(formatTime(67_040)).toBe('1:07.04')
  expect(formatTime(3_667_049)).toBe('1:01:07.04')
})

it('formats a record as score then time', () => {
  expect(formatRecord({ correct: 43, total: 50, ms: 372_000 })).toBe('43/50 in 6:12.00')
})
