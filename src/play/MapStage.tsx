import { useEffect, useState } from 'react'
import type { GlobeData, MapData, Place } from '../game/types'
import { GlobeBoard } from './GlobeBoard'
import { MapBoard } from './MapBoard'

interface Props {
  load: () => Promise<MapData>
  /** Offer a globe view, with a switch between it and the flat map. */
  globe?: () => Promise<GlobeData>
  places: Place[]
  found: ReadonlySet<string>
  latest?: string
  missed: ReadonlySet<string>
  wrong?: string
  highlight?: string
  borders: boolean
  onPick?: (id: string) => void
}

type View = 'map' | 'globe'
const VIEW_KEY = 'geotrainer:view'

/** The last view picked, kept for every game that has a globe. */
function storedView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === 'globe' ? 'globe' : 'map'
  } catch {
    return 'map'
  }
}

/** Loads whatever `load` gives, keeping the last result until a new one arrives. */
function useLoaded<T>(load: (() => Promise<T>) | undefined) {
  const [state, setState] = useState<{ load?: () => Promise<T>; value?: T; failed?: boolean }>({})
  useEffect(() => {
    if (!load) return
    let live = true
    load().then(
      (value) => live && setState({ load, value }),
      () => live && setState({ load, failed: true }),
    )
    return () => {
      live = false
    }
  }, [load])
  return state.load === load ? state : {}
}

/** Loads a game's map (or globe) and shows it filling in. */
export function MapStage({ load, globe, ...board }: Props) {
  const [view, setView] = useState<View>(storedView)
  const showGlobe = view === 'globe' && globe !== undefined
  const map = useLoaded(showGlobe ? undefined : load)
  const sphere = useLoaded(showGlobe ? globe : undefined)

  const choose = (next: View) => {
    setView(next)
    try {
      localStorage.setItem(VIEW_KEY, next)
    } catch {
      // Private browsing: the choice just isn't remembered.
    }
  }

  const controls = globe && (
    <div className="map-view" role="group" aria-label="View">
      {(['map', 'globe'] as const).map((v) => (
        <button
          key={v}
          type="button"
          className="map-view-button"
          aria-pressed={(v === 'globe') === showGlobe}
          onClick={() => choose(v)}
        >
          {v === 'map' ? 'Map' : 'Globe'}
        </button>
      ))}
    </div>
  )

  if (showGlobe ? sphere.failed : map.failed)
    return <p className="map-status">The map didn’t load. Check your connection and reload the page.</p>
  if (showGlobe) return sphere.value ? <GlobeBoard globe={sphere.value} controls={controls} {...board} /> : null
  return map.value ? <MapBoard map={map.value} controls={controls} {...board} /> : null
}
