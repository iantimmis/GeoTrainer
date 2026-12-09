import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { buildAnswerIndex, matchAnswer } from '../../game/answers'
import { modesFor } from '../../game/modes'
import { borderGames } from '.'

const byId = new Map(countries.map((c) => [c.id, c]))

it('lists borders both ways', () => {
  for (const c of countries)
    for (const b of c.borders ?? []) expect(byId.get(b)?.borders, `${c.id} and ${b}`).toContain(c.id)
})

it('has a game for every country with a land border, and none for islands', () => {
  expect(borderGames.length).toBe(countries.filter((c) => c.borders?.length).length)
  expect(borderGames.find((g) => g.id === 'borders-isl')).toBeUndefined()
})

it('asks for France’s neighbours, starting on a blank map', () => {
  const france = borderGames.find((g) => g.id === 'borders-fra')!
  expect(france.places.map((p) => p.name).sort()).toEqual(
    ['Andorra', 'Belgium', 'Germany', 'Italy', 'Luxembourg', 'Monaco', 'Spain', 'Switzerland'].sort(),
  )
  expect(modesFor(france.board)[0]).toBe('blank')
  expect(modesFor(france.board)).toContain('recall')
  expect(matchAnswer(buildAnswerIndex(france.places), 'germany')).toBe('DEU')
})
