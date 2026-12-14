import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { useEffect, useState } from 'react'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { SortItem } from '../game/types'

const W = 975
const H = 500

/** The world's land as one path, loaded once. */
let land: Promise<string> | undefined
function loadLand(projection: ReturnType<typeof geoNaturalEarth1>) {
  land ??= import('world-atlas/land-110m.json').then(({ default: raw }) => {
    const topology = raw as unknown as Topology<{ land: GeometryCollection }>
    return geoPath(projection)(feature(topology, topology.objects.land)) ?? ''
  })
  return land
}

const projection = geoNaturalEarth1().fitExtent(
  [
    [12, 12],
    [W - 12, H - 12],
  ],
  { type: 'Sphere' },
)

/** Where a round's items are on the world, numbered in their right order. */
export function SortMap({ order }: { order: SortItem[] }) {
  const [d, setD] = useState<string>()
  useEffect(() => {
    let live = true
    loadLand(projection).then((p) => live && setD(p))
    return () => {
      live = false
    }
  }, [])
  return (
    <svg className="sort-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Where the cities are">
      {d && <path className="sort-map-land" d={d} />}
      {order.map((item, i) => {
        const p = item.at && projection(item.at)
        if (!p) return null
        return (
          <g key={item.id} className="sort-map-pin" transform={`translate(${p[0]} ${p[1]})`}>
            <circle r={9} />
            <text dy="0.35em">{i + 1}</text>
          </g>
        )
      })}
    </svg>
  )
}
