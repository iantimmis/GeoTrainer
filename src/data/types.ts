import type { Place } from '../game/types'

export type Continent = 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania'

export interface Country extends Place {
  /** ISO 3166-1 alpha-3, e.g. "FRA". */
  id: string
  continent: Continent
  /** ISO 3166-1 numeric, matching world-atlas geometry ids. Kosovo has none. */
  numeric?: string
  /** ISO 3166-1 alpha-2, used for flag images. */
  alpha2: string
  capital: string
  /** Other spellings or second capitals that also count. */
  capitalAliases?: string[]
  /** Rough center, used to place a marker when a country has no drawable shape. */
  latlng: [number, number]
  /** Countries it shares a land border with, by id; unset for islands. */
  borders?: string[]
}
