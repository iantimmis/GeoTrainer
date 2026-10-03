import { useEffect, useState } from 'react'
import type { MapData, Place } from '../game/types'
import { MapBoard } from './MapBoard'

interface Props {
  load: () => Promise<MapData>
  places: Place[]
  found: ReadonlySet<string>
  latest?: string
  missed: ReadonlySet<string>
  wrong?: string
  highlight?: string
  borders: boolean
  onPick?: (id: string) => void
}

/** Loads a game's map and shows it filling in. */
export function MapStage({ load, ...board }: Props) {
  const [map, setMap] = useState<MapData>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let live = true
    load().then(
      (m) => live && setMap(m),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [load])

  if (failed) return <p className="map-status">The map didn’t load. Check your connection and reload the page.</p>
  return map ? <MapBoard map={map} {...board} /> : null
}
