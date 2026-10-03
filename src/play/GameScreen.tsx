import { useEffect, useRef, useState } from 'react'
import { hrefFor } from '../app/router'
import { formatTime } from '../game/time'
import type { GameDefinition, MapData } from '../game/types'
import { useClock, useRun } from '../game/useRun'
import { MapBoard } from './MapBoard'
import { SplitName } from './SplitName'
import './GameScreen.css'

export function GameScreen({ game }: { game: GameDefinition }) {
  const [map, setMap] = useState<MapData>()
  const [mapError, setMapError] = useState(false)
  const { run, typed, found, finished, best, newBest, type, submit, giveUp, restart } = useRun(game)
  const clock = useClock(run)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let live = true
    game.loadMap().then(
      (m) => live && setMap(m),
      () => live && setMapError(true),
    )
    return () => {
      live = false
    }
  }, [game])

  useEffect(() => {
    if (!finished) input.current?.focus()
  }, [finished])

  const names = new Map(game.places.map((p) => [p.id, p.name]))
  const latest = run.splits.at(-1)?.id
  const missed = game.places.filter((p) => !found.has(p.id)).sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className={`game game-${run.status}`}>
      <section className="game-map" aria-label="Map">
        {map && (
          <MapBoard map={map} places={game.places} found={found} latest={latest} revealMissed={run.status === 'gaveUp'} />
        )}
        {mapError && <p className="map-status">The map didn’t load. Check your connection and reload the page.</p>}
      </section>

      <aside className="run-panel">
        <header className="run-head">
          <a className="back-link" href={hrefFor({ name: 'hub' })}>
            <svg viewBox="0 0 16 16" aria-hidden="true" width="16" height="16">
              <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            All games
          </a>
          <h1 className="run-title">{game.title}</h1>
        </header>

        <div className="run-live">
          <p className="run-clock tabular" aria-live="off">
            {formatTime(clock)}
          </p>

          <div className="run-meta">
            <span className="tabular">
              <strong>{found.size}</strong> / {game.places.length}
            </span>
            <span className="run-best tabular">{best === undefined ? 'No best yet' : `Best ${formatTime(best)}`}</span>
          </div>

          {!finished ? (
            <form
              className="run-entry"
              onSubmit={(e) => {
                e.preventDefault()
                submit()
              }}
            >
              <label className="visually-hidden" htmlFor="answer">
                Type a {game.noun}
              </label>
              <input
                id="answer"
                ref={input}
                className="run-input"
                value={typed}
                onChange={(e) => type(e.target.value)}
                placeholder={`Type a ${game.noun}`}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              <button type="button" className="run-button" onClick={giveUp} disabled={run.status !== 'running'}>
                Give up
              </button>
            </form>
          ) : (
            <div className="run-result" role="status">
              <p className="run-verdict">
                {run.status === 'complete'
                  ? newBest
                    ? 'Complete. New personal best.'
                    : 'Complete.'
                  : `${missed.length} left unnamed.`}
              </p>
              <button type="button" className="run-button is-primary" onClick={restart} autoFocus>
                Play again
              </button>
            </div>
          )}
        </div>

        {run.status === 'gaveUp' && missed.length > 0 && (
          <section className="run-missed" aria-labelledby="missed-title">
            <h2 id="missed-title" className="run-section-title">
              Missed
            </h2>
            <ul className="missed-list">
              {missed.map((p) => (
                <li key={p.id}>{p.name}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="run-splits" aria-labelledby="splits-title">
          <h2 id="splits-title" className="run-section-title">
            Splits
          </h2>
          {run.splits.length === 0 ? (
            <p className="splits-empty">Names you get land here, newest first.</p>
          ) : (
            <ol className="splits-list" reversed>
              {run.splits
                .slice()
                .reverse()
                .map((s, i) => (
                  <li key={s.id} className="split-row">
                    <SplitName name={names.get(s.id) ?? s.id} animate={i === 0 && !finished} />
                    <span className="split-time tabular">{formatTime(s.at)}</span>
                  </li>
                ))}
            </ol>
          )}
        </section>
      </aside>
    </div>
  )
}
