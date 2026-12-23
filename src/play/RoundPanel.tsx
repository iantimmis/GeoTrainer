import type { ReactNode } from 'react'
import { levels, type Level } from '../game/modes'
import type { GameDefinition } from '../game/types'
import { metaOf } from '../games/catalog'
import { medalsFor } from '../games/medals'
import { BackLink } from './BackLink'
import { Dropdown } from './Dropdown'
import { MedalDetails } from './RunControls'
import './GameScreen.css'
import './RunControls.css'

interface Props {
  game: GameDefinition
  /** The round's rules in a sentence or two. */
  rules: string
  /** For games with levels: the level, what each level means, and a way to switch. */
  level?: { value: Level; describe: (level: Level) => string; onChange: (level: Level) => void }
  score: number
  count: number
  best: { best: number; perfect: number; rounds: number }
  /** Set once the round is over: the verdict, any new best, and how to play another. */
  result?: { verdict: string; newBest: boolean; again: () => void }
  children?: ReactNode
}

/**
 * The side panel for round-based games (sorting, puzzles, ear training), laid
 * out like every other game's: title, a sentence with the difficulty, folded
 * medals, then the big number, the count and the result.
 */
export function RoundPanel({ game, rules, level, score, count, best, result }: Props) {
  const medals = medalsFor(metaOf(game))
  return (
    <aside className="run-panel">
      <header className="run-head">
        <BackLink />
        <h1 className="run-title">{game.region?.family ?? game.title}</h1>
        <div className="run-controls">
          {level && (
            <div className="choice-sentence">
              Play on{' '}
              <Dropdown
                name="Difficulty"
                value={levels.find((l) => l.id === level.value)?.label}
                options={levels.map((l) => ({
                  id: l.id,
                  label: `${l.label}: ${level.describe(l.id)}`,
                  content: (
                    <>
                      <span className="choice-name">{l.label}</span>
                      <span className="choice-note">{level.describe(l.id)}</span>
                    </>
                  ),
                }))}
                selected={level.value}
                onSelect={(id) => level.onChange(id as Level)}
                buttonClassName="choice-word"
                wide
              />
            </div>
          )}
          <p className="choice-rules">{rules}</p>
          <MedalDetails game={game} medals={medals} />
        </div>
      </header>

      <div className="run-live">
        <p className="run-clock tabular">
          {score}
          <span className="run-clock-of">/{count}</span>
        </p>
        <div className="run-meta">
          <span className="tabular">{result ? 'Round over' : 'This round'}</span>
          <span
            className={`run-best tabular${best.rounds === 0 ? ' is-empty' : ''}${result?.newBest ? ' is-new' : ''}`}
          >
            {best.rounds === 0
              ? 'No rounds yet'
              : `Best ${best.best}/${count}${best.perfect ? `, ${best.perfect} perfect` : ''}`}
          </span>
        </div>
        {result && (
          <div className="run-result" role="status">
            <p className="run-verdict">{result.verdict}</p>
            {result.newBest && (
              <div className="run-moment">
                <p className="run-moment-best">New best</p>
              </div>
            )}
            <button type="button" className="run-button is-primary" onClick={result.again}>
              New round
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
