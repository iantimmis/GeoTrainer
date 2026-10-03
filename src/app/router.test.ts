import { expect, it } from 'vitest'
import { hrefFor, parseRoute } from './router'

it('round-trips routes through the hash', () => {
  expect(parseRoute('')).toEqual({ name: 'hub' })
  expect(parseRoute('#/')).toEqual({ name: 'hub' })
  expect(parseRoute('#/play/us-states')).toEqual({ name: 'play', gameId: 'us-states' })
  expect(hrefFor({ name: 'play', gameId: 'africa' })).toBe('#/play/africa')
})
