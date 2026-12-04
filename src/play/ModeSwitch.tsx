import type { CSSProperties } from 'react'
import { hrefFor } from '../app/router'
import { describeLevel, levels, modes, modesFor, type Level, type Mode } from '../game/modes'
import { getRecord } from '../game/records'
import { regionsOf } from '../games'
import type { GameDefinition } from '../game/types'
import './ModeSwitch.css'

interface Props {
  game: GameDefinition
  mode: Mode
  level: Level
  /** While a run is live the choice is locked and shown as a label. */
  locked: boolean
}

/** Mode and difficulty, chosen right on the game page; switching starts a fresh run. */
export function ModeSwitch({ game, mode, level, locked }: Props) {
  const go = (next: { gameId?: string; mode?: Mode; level?: Level }) =>
    window.location.replace(
      hrefFor({ name: 'play', gameId: next.gameId ?? game.id, mode: next.mode ?? mode, level: next.level ?? level }),
    )
  const regions = regionsOf(game)
  const offered = modes.filter((m) => modesFor(game.board).includes(m.id))

  if (locked) {
    return (
      <p className="mode-label">
        {modes.find((m) => m.id === mode)?.label} / {levels.find((l) => l.id === level)?.label}
      </p>
    )
  }

  return (
    <div className="mode-switch">
      {regions.length > 1 && (
        <div className="mode-row is-grid" role="radiogroup" aria-label="Region">
          {regions.map((g) => (
            <button
              key={g.id}
              type="button"
              role="radio"
              aria-checked={g.id === game.id}
              title={g.title}
              className="mode-option"
              onClick={() => go({ gameId: g.id })}
            >
              {g.region?.label}
            </button>
          ))}
        </div>
      )}
      <div
        className={`mode-row${offered.length > 4 ? ' is-grid' : ''}`}
        style={offered.length > 4 ? ({ '--cols': 3 } as CSSProperties) : undefined}
        role="radiogroup"
        aria-label="Mode"
      >
        {offered.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={m.id === mode}
            title={m.blurb}
            className="mode-option"
            onClick={() => go({ mode: m.id })}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="mode-row" role="radiogroup" aria-label="Difficulty">
        {levels.map((l) => {
          const record = getRecord(game.id, mode, l.id, game.places.length)
          return (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={l.id === level}
              className="mode-option"
              onClick={() => go({ level: l.id })}
            >
              {l.label}
              <span className={`mode-best tabular${record ? '' : ' is-empty'}`}>
                {record ? `${record.correct}/${record.total}` : '–'}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mode-rules">{describeLevel(level, mode)}</p>
    </div>
  )
}
