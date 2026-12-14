import type { Feature } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { Country } from '../../data/types'
import type { MapData } from '../../game/types'
import { boundsOf, frameOf, mainland } from '../borders/map'
import { countryIdOf, loadCountriesMap } from '../countries/map'

/** How many times its own size the view is around the country, so its neighbours' borders show. */
const ZOOM_OUT = 2.6
/** Every view is at least this many degrees across, so small countries still have a region around them. */
const MIN_SPAN = 6

/** A country in the middle of the borders around it, nothing named. */
export async function loadBorderMap(country: Country): Promise<MapData> {
  const { default: raw } = await import('world-atlas/countries-50m.json')
  const topology = raw as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
  const target = (feature(topology, topology.objects.countries).features as Feature[]).find(
    (f) => countryIdOf(f) === country.id,
  )
  const [lat, lon] = country.latlng
  const [[w, s], [e, n]] = target
    ? boundsOf(mainland(target))
    : [
        [lon, lat],
        [lon, lat],
      ]
  const cx = (w + e) / 2
  const cy = (s + n) / 2
  const half = (Math.max(e - w, n - s, MIN_SPAN) * ZOOM_OUT) / 2
  const halfY = half * 0.75
  return loadCountriesMap(
    [country],
    frameOf([
      [cx - half, Math.max(-85, cy - halfY)],
      [cx + half, Math.min(85, cy + halfY)],
    ]),
  )
}
