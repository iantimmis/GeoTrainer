import { useSyncExternalStore } from 'react'
import { isLevel, isMode, type Level, type Mode } from '../game/modes'

/**
 * Hash routes keep the site deployable as plain static files:
 *   #/                         the hub
 *   #/play/<id>                choose a mode and difficulty
 *   #/play/<id>/<mode>/<level> a run
 */
export type Route =
  | { name: 'hub' }
  | { name: 'setup'; gameId: string }
  | { name: 'play'; gameId: string; mode: Mode; level: Level }

export function parseRoute(hash: string): Route {
  const match = /^#\/play\/([\w-]+)(?:\/([\w-]+)\/([\w-]+))?/.exec(hash)
  if (!match) return { name: 'hub' }
  const [, gameId, mode, level] = match
  if (isMode(mode) && isLevel(level)) return { name: 'play', gameId, mode, level }
  return { name: 'setup', gameId }
}

export function hrefFor(route: Route): string {
  switch (route.name) {
    case 'hub':
      return '#/'
    case 'setup':
      return `#/play/${route.gameId}`
    case 'play':
      return `#/play/${route.gameId}/${route.mode}/${route.level}`
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseRoute(hash)
}
