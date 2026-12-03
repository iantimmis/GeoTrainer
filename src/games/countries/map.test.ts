import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { loadCountriesMap } from './map'

it('keeps the dots of countries split by the antimeridian on their own side of the world', async () => {
  const map = await loadCountriesMap(countries, 'world')
  const dot = (id: string) => map.shapes.find((s) => s.id === id && s.marker)?.marker
  // Kiribati and Fiji sit just west of 180°, at the map's right edge, not mid-Atlantic.
  for (const id of ['KIR', 'FJI']) expect(dot(id)?.[0]).toBeGreaterThan(900)
  // Samoa and Tonga sit just east of it, at the left edge.
  for (const id of ['WSM', 'TON']) expect(dot(id)?.[0]).toBeLessThan(75)
})
