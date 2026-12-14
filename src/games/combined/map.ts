import { geoBounds, geoPath } from 'd3-geo'
import type { Feature } from 'geojson'
import { feature, merge } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { countries } from '../../data/countries'
import type { MapData } from '../../game/types'
import { mainland } from '../borders/map'
import { countryIdOf, loadCountriesMap, regionProjection, type Frame } from '../countries/map'

const WIDTH = 900

type Box = [[number, number], [number, number]]

/** The lon/lat box around the members' mainlands, padded, with east past 180 across the antimeridian. */
function boxAround(features: Feature[]): Box {
  const boxes = features.map((f) => {
    const [[w, s], [e, n]] = geoBounds(mainland(f))
    return [
      [w, s],
      [e < w ? e + 360 : e, n],
    ] as Box
  })
  const w = Math.min(...boxes.map((b) => b[0][0]))
  const s = Math.min(...boxes.map((b) => b[0][1]))
  const e = Math.max(...boxes.map((b) => b[1][0]))
  const n = Math.max(...boxes.map((b) => b[1][1]))
  const pad = Math.max(e - w, n - s) * 0.12
  return [
    [w - pad, Math.max(-85, s - pad)],
    [e + pad, Math.min(85, n + pad)],
  ]
}

function frameOf(bounds: Box): Frame {
  const [[w, s], [e, n]] = bounds
  const mid = (((s + n) / 2) * Math.PI) / 180
  const ratio = (n - s) / Math.max(1, (e - w) * Math.cos(mid))
  return { bounds, width: WIDTH, height: Math.round(Math.min(900, Math.max(440, WIDTH * ratio))) }
}

/** The group drawn as one outline, with no borders inside it; each country fills in over it as it is named. */
export async function loadCombinedMap(ids: string[]): Promise<MapData> {
  const { default: raw } = await import('world-atlas/countries-50m.json')
  const topology = raw as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
  const geometries = topology.objects.countries.geometries.filter((g) => {
    const id = countryIdOf(feature(topology, g) as Feature)
    return id !== undefined && ids.includes(id)
  })
  const members = geometries.map((g) => feature(topology, g) as Feature)
  const frame = frameOf(boxAround(members))
  const map = await loadCountriesMap(
    countries.filter((c) => ids.includes(c.id)),
    frame,
  )
  const path = geoPath(
    regionProjection(frame).clipExtent([
      [0, 0],
      [frame.width, frame.height],
    ]),
  )
  return { ...map, focus: path(merge(topology, geometries as Parameters<typeof merge>[1])) ?? '' }
}
