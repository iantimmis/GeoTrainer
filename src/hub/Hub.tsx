import { hrefFor } from '../app/router'
import { lastPlayed } from '../game/records'
import { formatRecord } from '../game/time'
import { games, groups } from '../games'
import './Hub.css'

const plural = (noun: string) => (noun.endsWith('y') ? `${noun.slice(0, -1)}ies` : `${noun}s`)

export function Hub() {
  const shelves = groups
    .map((group) => ({ group, games: games.filter((g) => g.group === group) }))
    .filter((shelf) => shelf.games.length > 0)

  return (
    <div className="hub">
      <header className="hub-header">
        <h1 className="wordmark">GeoTrainer</h1>
        <p className="hub-lede">
          Name every one. Type, click or drag your way through each set, from untimed practice to a hard clock.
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
              {games.map((game) => {
                const best = lastPlayed(game.id, game.places.length)?.record
                return (
                  <li key={game.id}>
                    <a className="shelf-row" href={hrefFor({ name: 'setup', gameId: game.id })}>
                      <span className="shelf-name">{game.title}</span>
                      <span className="shelf-count tabular">
                        {game.places.length} {game.board.kind === 'flags' ? 'flags' : plural(game.noun)}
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
