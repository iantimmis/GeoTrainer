import type { FeatureCollection } from 'geojson'
import type { GlobeData, MapData } from '../../game/types'
import { loadOverlayGlobe } from '../globe'
import { loadWorldOverlay } from '../worldOverlay'

/** The world's seas, outlined by Natural Earth's marine areas, with land drawn over them. */
export async function loadSeasMap(): Promise<MapData> {
  const { default: seas } = await import('../../data/seas.json')
  return loadWorldOverlay(seas as unknown as FeatureCollection, { landOnTop: true })
}

/** The same seas on a globe. */
export async function loadSeasGlobe(): Promise<GlobeData> {
  const { default: seas } = await import('../../data/seas.json')
  return loadOverlayGlobe(seas as unknown as FeatureCollection, { landOnTop: true })
}
