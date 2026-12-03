import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { outlineOf } from '../../play/outline'
import { loadCountryOutlines } from './outlines'

it('has an outline for every country', async () => {
  const outlines = await loadCountryOutlines()
  expect(countries.filter((c) => !outlines.has(c.id)).map((c) => c.id)).toEqual([])
  for (const c of countries) expect(outlineOf(outlines.get(c.id)!)).toBeDefined()
})
