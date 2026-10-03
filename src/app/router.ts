import { useSyncExternalStore } from 'react'
import { isLevel, isMode, type Level, type Mode } from '../game/modes'

/**
 * Hash routes keep the site deployable as plain static files:
 *   #/                         the hub
 *   #/more                     more games, beyond geography
 *   #/play/<id>                a game, in the mode and level last played
 *   #/play/<id>/<mode>/<level> a game in a given mode and level
 */
export type Route = { name: 'hub' } | { name: 'more' } | { name: 'play'; gameId: string; mode?: Mode; level?: Level }

export function parseRoute(hash: string): Route {
  if (/^#\/more\/?$/.test(hash)) return { name: 'more' }
  const match = /^#\/play\/([\w-]+)(?:\/([\w-]+)\/([\w-]+))?/.exec(hash)
  if (!match) return { name: 'hub' }
  const [, gameId, mode, level] = match
  if (isMode(mode) && isLevel(level)) return { name: 'play', gameId, mode, level }
  return { name: 'play', gameId }
}

export function hrefFor(route: Route): string {
  if (route.name === 'hub') return '#/'
  if (route.name === 'more') return '#/more'
  const base = `#/play/${route.gameId}`
  return route.mode && route.level ? `${base}/${route.mode}/${route.level}` : base
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseRoute(hash)
}
