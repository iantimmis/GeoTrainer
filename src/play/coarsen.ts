import type { Feature, FeatureCollection, Geometry, Position } from 'geojson'

type Area = Feature | FeatureCollection | Geometry
type Ring = Position[]

/** Every `step`th point of a ring, keeping its ends; small rings stay whole so islands keep their shape. */
function thinRing(ring: Ring, step: number): Ring {
  if (ring.length < step * 6) return ring
  const thinned = ring.filter((_, i) => i % step === 0)
  thinned.push(ring[ring.length - 1])
  return thinned
}

/**
 * A rough copy of an area with a fraction of its points, drawn while the globe
 * is moving so a spin stays smooth; the full detail comes back when it stops.
 */
export function coarsen<T extends Area>(area: T, step = 6): T {
  const geometry = (g: Geometry): Geometry => {
    switch (g.type) {
      case 'Polygon':
        return { ...g, coordinates: g.coordinates.map((r) => thinRing(r, step)) }
      case 'MultiPolygon':
        return { ...g, coordinates: g.coordinates.map((p) => p.map((r) => thinRing(r, step))) }
      case 'LineString':
        return { ...g, coordinates: thinRing(g.coordinates, step) }
      case 'MultiLineString':
        return { ...g, coordinates: g.coordinates.map((r) => thinRing(r, step)) }
      case 'GeometryCollection':
        return { ...g, geometries: g.geometries.map(geometry) }
      default:
        return g
    }
  }
  if (area.type === 'FeatureCollection') return { ...area, features: area.features.map((f) => coarsen(f, step)) } as T
  if (area.type === 'Feature') return { ...area, geometry: area.geometry && geometry(area.geometry) } as T
  return geometry(area) as T
}
