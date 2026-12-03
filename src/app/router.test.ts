import { expect, it } from 'vitest'
import { hrefFor, parseRoute } from './router'

it('round-trips routes through the hash', () => {
  expect(parseRoute('')).toEqual({ name: 'hub' })
  expect(parseRoute('#/')).toEqual({ name: 'hub' })
  expect(parseRoute('#/play/us-states')).toEqual({ name: 'play', gameId: 'us-states' })
  expect(parseRoute('#/play/africa/click/hard')).toEqual({ name: 'play', gameId: 'africa', mode: 'click', level: 'hard' })
  expect(parseRoute('#/play/africa/nope/hard')).toEqual({ name: 'play', gameId: 'africa' })
  expect(hrefFor({ name: 'play', gameId: 'africa', mode: 'type', level: 'easy' })).toBe('#/play/africa/type/easy')
  expect(hrefFor({ name: 'play', gameId: 'africa' })).toBe('#/play/africa')
  // The old More games page is gone; its link lands on the hub.
  expect(parseRoute('#/more')).toEqual({ name: 'hub' })
})
