import { hrefFor } from '../app/router'
import { lastPlayed, lastRegion } from '../game/records'
import { formatRecord } from '../game/time'
import type { GameDefinition } from '../game/types'
import { games, groups, moreGroups, regionsOf } from '../games'
import { BackLink } from '../play/BackLink'
import './Hub.css'

/** Nouns that are their own plural. */
const INVARIANT = new Set(['Pokémon'])

const plural = (noun: string) =>
  INVARIANT.has(noun) ? noun : noun.endsWith('y') ? `${noun.slice(0, -1)}ies` : `${noun}s`

/**
 * One row per game, except a family of regional games (Countries of Africa,
 * of Europe…) shows once, opening the region last played or the whole world.
 */
function rowsOf(shelf: GameDefinition[]): { game: GameDefinition; title: string; regions: number }[] {
  const seen = new Set<string>()
  const rows = []
  for (const game of shelf) {
    const family = game.region?.family
    if (!family) {
      rows.push({ game, title: game.title, regions: 0 })
      continue
    }
    if (seen.has(family)) continue
    seen.add(family)
    const siblings = regionsOf(game)
    const last = siblings.find((g) => g.id === lastRegion(family)) ?? siblings[0]
    rows.push({ game: last, title: family, regions: siblings.length })
  }
  return rows
}

/** The game list: geography on the home page, everything else under More games. */
export function Hub({ section = 'geography' }: { section?: 'geography' | 'more' }) {
  const more = section === 'more'
  const shelves = (more ? moreGroups : groups)
    .map((group) => ({ group, games: games.filter((g) => g.group === group) }))
    .filter((shelf) => shelf.games.length > 0)

  return (
    <div className="hub">
      <header className="hub-header">
        {more && <BackLink label="Geography" />}
        <div className="hub-title-row">
          <h1 className="wordmark">{more ? 'More games' : 'GeoTrainer'}</h1>
          {!more && (
            <a className="run-button hub-more" href={hrefFor({ name: 'more' })}>
              More games
            </a>
          )}
        </div>
        <p className="hub-lede">
          {more
            ? 'The same modes, difficulties and scoring, for sets beyond geography.'
            : 'Name every one. Type, click or drag your way through each set, from untimed practice to a hard clock.'}
        </p>
      </header>

      <main className="hub-shelves">
        {shelves.length === 0 && <p className="hub-empty">No games yet.</p>}
        {shelves.map(({ group, games }) => (
          <section key={group} className="shelf" aria-labelledby={`shelf-${group}`}>
            <h2 id={`shelf-${group}`} className="shelf-title">
              {group}
            </h2>
            <ul className="shelf-list">
              {rowsOf(games).map(({ game, title, regions }) => {
                const best = lastPlayed(game.id, game.places.length)?.record
                return (
                  <li key={game.id}>
                    <a className="shelf-row" href={hrefFor({ name: 'play', gameId: game.id })}>
                      <span className="shelf-name">
                        {title}
                        {regions > 0 && <span className="shelf-region"> · {game.region?.label}</span>}
                      </span>
                      <span className="shelf-count tabular">
                        {regions > 0
                          ? `${regions} regions`
                          : `${game.places.length} ${game.board.kind === 'flags' ? 'flags' : plural(game.noun)}`}
                      </span>
                      <span className={`shelf-best tabular${best === undefined ? ' is-empty' : ''}`}>
                        {best === undefined ? 'no run yet' : formatRecord(best)}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </main>
    </div>
  )
}
