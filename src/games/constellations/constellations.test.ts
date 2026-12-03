import { expect, it } from 'vitest'
import data from '../../data/constellations.json'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { constellationGames } from '.'

const [famous, all] = constellationGames

it('has all 88 constellations, with the brighter ones in the famous set', () => {
  expect(all.places).toHaveLength(88)
  expect(new Set(data.map((c) => c.id)).size).toBe(88)
  expect(famous.places.map((p) => p.name)).toContain('Orion')
  expect(famous.places.length).toBeLessThan(50)
})

it('accepts English names', () => {
  const index = buildAnswerIndex(all.places)
  expect(matchAnswer(index, 'great bear')).toBe('uma')
  expect(matchAnswer(index, 'southern cross')).toBe('cru')
  expect(matchAnswer(index, 'scorpio')).toBe('sco')
})
