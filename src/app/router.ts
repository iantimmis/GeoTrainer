import { useSyncExternalStore } from 'react'

/**
 * Hash routes keep the site deployable as plain static files:
 *   #/            the hub
 *   #/play/<id>   a game
 */
export type Route = { name: 'hub' } | { name: 'play'; gameId: string }

export function parseRoute(hash: string): Route {
  const match = /^#\/play\/([\w-]+)/.exec(hash)
  return match ? { name: 'play', gameId: match[1] } : { name: 'hub' }
}

export function hrefFor(route: Route): string {
  return route.name === 'play' ? `#/play/${route.gameId}` : '#/'
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseRoute(hash)
}
