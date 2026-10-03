import { expect, it } from 'vitest'
import { countries } from '../../data/countries'
import { flagUrl } from './urls'

it('has a flag for every country', () => {
  const missing = countries.filter((c) => !flagUrl(c.alpha2)).map((c) => c.name)
  expect(missing).toEqual([])
})
