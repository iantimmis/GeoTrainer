import { expect, it } from 'vitest'
import type { Polygon } from 'geojson'
import { coarsen } from './coarsen'

const ring = (n: number) => [...Array.from({ length: n }, (_, i) => [i, i % 2]), [0, 0]]

it('keeps a sixth of a long ring, closed, and small rings whole', () => {
  const big: Polygon = { type: 'Polygon', coordinates: [ring(400)] }
  const rough = coarsen(big)
  expect(rough.coordinates[0].length).toBeLessThan(80)
  expect(rough.coordinates[0].at(-1)).toEqual([0, 0])
  const small: Polygon = { type: 'Polygon', coordinates: [ring(10)] }
  expect(coarsen(small).coordinates[0]).toHaveLength(11)
})
