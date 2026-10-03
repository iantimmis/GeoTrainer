import { geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { MapData } from '../../game/types'

const DC = '11'

/** us-atlas ships states already projected to Albers USA in a 975 × 610 frame. */
export async function loadUsStatesMap(): Promise<MapData> {
  const { default: raw } = await import('us-atlas/states-albers-10m.json')
  const topology = raw as unknown as Topology<{ states: GeometryCollection }>
  const path = geoPath()
  const shapes = feature(topology, topology.objects.states)
    .features.filter((f) => f.id !== DC)
    .map((f) => ({ id: String(f.id), d: path(f) ?? '' }))
  return { width: 975, height: 610, shapes }
}
