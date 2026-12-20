import { useEffect, useMemo, useState } from 'react'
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
  skipped?: ReadonlySet<string>
  wrong?: string
  highlight?: string
  borders: boolean
  onPick?: (id: string) => void
  /** Draw only what has been named (or missed): the rest of the map stays empty. */
  blank?: boolean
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
export function MapStage({ load, globe, blank = false, ...board }: Props) {
  const [view, setView] = useState<View>(storedView)
  const showGlobe = view === 'globe' && globe !== undefined
  const map = useLoaded(showGlobe ? undefined : load)
  const sphere = useLoaded(showGlobe ? globe : undefined)

  // Blank map: only named (or missed) places are drawn, with no land around them.
  const { found, missed, skipped } = board
  const shown = (id: string) => found.has(id) || missed.has(id) || !!skipped?.has(id)
  const mapData = useMemo(
    () =>
      map.value && blank && !map.value.keepContext
        ? {
            ...map.value,
            context: undefined,
            shapes: map.value.shapes.filter((s) => shown(s.id)),
            insets: map.value.insets?.map((inset) => ({
              ...inset,
              context: undefined,
              shapes: inset.shapes.filter((s) => shown(s.id)),
            })),
          }
        : map.value,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [map.value, blank, found, missed, skipped],
  )
  const globeData = useMemo(
    () =>
      sphere.value && blank
        ? { ...sphere.value, context: undefined, shapes: sphere.value.shapes.filter((s) => shown(s.id)) }
        : sphere.value,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sphere.value, blank, found, missed, skipped],
  )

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
  if (showGlobe) return globeData ? <GlobeBoard globe={globeData} controls={controls} {...board} /> : null
  // A blank map that keeps its land hides unnamed places as plain land instead of leaving holes.
  const conceal = blank && !!mapData?.keepContext
  return mapData ? <MapBoard map={mapData} controls={controls} conceal={conceal} {...board} /> : null
}
