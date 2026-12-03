import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { languageGames } from '.'
import { mainLanguage } from './languages'

const [game] = languageGames

it('gives every country exactly one main language', () => {
  expect(Object.keys(mainLanguage).sort()).toEqual(countries.map((c) => c.id).sort())
})

it('accepts common alternative names', () => {
  const index = buildAnswerIndex(game.places)
  expect(matchAnswer(index, 'farsi')).toBe('persian')
  expect(matchAnswer(index, 'mandarin')).toBe('chinese')
  expect(matchAnswer(index, 'tagalog')).toBe('filipino')
  expect(matchAnswer(index, 'spanish')).toBe('spanish')
})
