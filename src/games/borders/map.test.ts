import type { Feature } from 'geojson'
import { expect, it } from 'vitest'
import { frameFor, mainland } from './map'

const square = (w: number, s: number, size: number): Feature => ({
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [w, s],
        [w, s + size],
        [w + size, s + size],
        [w + size, s],
        [w, s],
      ],
    ],
  },
})

it('frames a country with its small neighbours in full', () => {
  const [[w, s], [e, n]] = frameFor(square(0, 40, 6), [square(6, 40, 3)])
  expect(w).toBeLessThanOrEqual(0)
  expect(s).toBeLessThanOrEqual(40)
  expect(e).toBeGreaterThanOrEqual(9)
  expect(n).toBeGreaterThanOrEqual(46)
})

it('cuts off a huge neighbour near the country', () => {
  const [, [e]] = frameFor(square(0, 40, 6), [square(6, 30, 100)])
  expect(e).toBeLessThan(30)
})

it('keeps only the largest piece of a spread-out country', () => {
  const home = square(0, 40, 6)
  const away = square(-60, 0, 1)
  const both: Feature = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'MultiPolygon',
      coordinates: [
        (home.geometry as { coordinates: number[][][] }).coordinates,
        (away.geometry as { coordinates: number[][][] }).coordinates,
      ],
    },
  }
  expect(mainland(both).geometry.type).toBe('Polygon')
  const [[w]] = frameFor(both, [])
  expect(w).toBeGreaterThan(-20)
})
