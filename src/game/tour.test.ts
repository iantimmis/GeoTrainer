import { beforeEach, expect, it } from 'vitest'
import { advanceTour, currentInTour, tourPosition } from './tour'

const ids = ['a', 'b', 'c']
const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  } as Storage
})

it('visits every game once before starting over', () => {
  const seen = [currentInTour('f', ids)]
  for (let i = 0; i < 2; i++) seen.push(advanceTour('f', ids, seen.at(-1)!))
  expect(seen.sort()).toEqual(ids)
  expect(tourPosition('f', ids, currentInTour('f', ids)).at).toBe(3)
  const again = advanceTour('f', ids, currentInTour('f', ids))
  expect(tourPosition('f', ids, again)).toEqual({ at: 1, of: 3 })
})

it('starts a new shuffle when the family changes', () => {
  currentInTour('f', ids)
  expect(ids.concat('d')).toContain(currentInTour('f', [...ids, 'd']))
  expect(tourPosition('f', [...ids, 'd'], currentInTour('f', [...ids, 'd'])).of).toBe(4)
})
