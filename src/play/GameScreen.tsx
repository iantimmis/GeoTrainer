import { useEffect, useRef, useState } from 'react'
import { hrefFor } from '../app/router'
import { formatRecord, formatTime } from '../game/time'
import type { GameDefinition } from '../game/types'
import { useClock, useRun } from '../game/useRun'
import { FlagBoard } from './FlagBoard'
import { nextOpen, shuffled } from './flagCursor'
import { MapStage } from './MapStage'
import { SplitName } from './SplitName'
import './GameScreen.css'

export function GameScreen({ game }: { game: GameDefinition }) {
  const isFlags = game.board.kind === 'flags'
  // Flags are asked one at a time, in a shuffled order so position gives nothing away.
  const [flagOrder] = useState(() => shuffled(game.places))
  const [cursor, setCursor] = useState<string>()
  const { run, typed, found, finished, target, best, newBest, type, submit, giveUp, restart } = useRun(game, {
    mode: 'type',
    level: 'easy',
    pickTarget: isFlags ? (resolved) => nextOpen(flagOrder, cursor, resolved) : undefined,
  })
  const clock = useClock(run)
  const input = useRef<HTMLInputElement>(null)

  const skip = () => {
    setCursor(nextOpen(flagOrder, target, found, true))
    type('')
    input.current?.focus()
  }

  useEffect(() => {
    if (!finished) input.current?.focus()
  }, [finished])

  const names = new Map(game.places.map((p) => [p.id, p.name]))
  const latest = run.splits.at(-1)?.id
  const missed = game.places.filter((p) => !found.has(p.id)).sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className={`game game-${run.status}`}>
      <section className={`game-board is-${game.board.kind}`} aria-label="Board">
        {game.board.kind === 'map' && (
          <MapStage
            load={game.board.load}
            places={game.places}
            found={found}
            latest={latest}
            revealMissed={run.status === 'gaveUp'}
          />
        )}
        {game.board.kind === 'flags' && (
          <FlagBoard
            order={flagOrder}
            flagUrl={game.board.flagUrl}
            found={found}
            current={finished ? undefined : target}
            latest={latest}
            revealMissed={run.status === 'gaveUp'}
            onSelect={(id) => {
              setCursor(id)
              input.current?.focus()
            }}
          />
        )}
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
            <span className={`run-best tabular${best === undefined ? ' is-empty' : ''}${newBest ? ' is-new' : ''}`}>
              {best === undefined ? 'No best yet' : `Best ${formatRecord(best)}`}
            </span>
          </div>

          {!finished ? (
            <form
              className="run-entry"
              onSubmit={(e) => {
                e.preventDefault()
                // On a flag, Enter with a wrong or empty answer moves on to the next flag.
                if (!submit() && isFlags) skip()
              }}
            >
              <label className="visually-hidden" htmlFor="answer">
                {isFlags ? 'Name the highlighted flag' : `Type a ${game.noun}`}
              </label>
              <input
                id="answer"
                ref={input}
                className="run-input"
                value={typed}
                onChange={(e) => type(e.target.value)}
                placeholder={isFlags ? 'Name this flag' : `Type a ${game.noun}`}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              {isFlags && (
                <button type="button" className="run-button" onClick={skip}>
                  Skip
                </button>
              )}
              <button type="button" className="run-button" onClick={giveUp} disabled={run.status !== 'running'}>
                Give up
              </button>
            </form>
          ) : (
            <div className="run-result" role="status">
              <p className="run-verdict">
                {run.status === 'complete' ? 'Complete.' : `${missed.length} left unnamed.`}
                {newBest && ' New personal best.'}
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
