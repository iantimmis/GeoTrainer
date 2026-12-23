// @ts-expect-error: the app has no Node types; vitest runs this file in Node.
import { writeFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { games } from '.'
import { catalog, metaOf } from './catalog'

/** `pnpm catalog` runs this with UPDATE_CATALOG=1 to rewrite catalog.json from the games. */
it('matches the games', () => {
  const fresh = games.map(metaOf)
  const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env
  if (env?.UPDATE_CATALOG) {
    writeFileSync(new URL('./catalog.json', import.meta.url), JSON.stringify(fresh, null, 1) + '\n')
    return
  }
  // Out of step? Run `pnpm catalog` after adding or changing a game.
  expect(catalog).toEqual(JSON.parse(JSON.stringify(fresh)))
})
