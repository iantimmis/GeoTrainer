import { hrefFor } from '../app/router'
import { describeLevel, levels, modes, modesFor, type Level, type Mode } from '../game/modes'
import { getRecord } from '../game/records'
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
  const go = (next: { mode?: Mode; level?: Level }) =>
    window.location.replace(
      hrefFor({ name: 'play', gameId: game.id, mode: next.mode ?? mode, level: next.level ?? level }),
    )

  if (locked) {
    return (
      <p className="mode-label">
        {modes.find((m) => m.id === mode)?.label} · {levels.find((l) => l.id === level)?.label}
      </p>
    )
  }

  return (
    <div className="mode-switch">
      <div className="mode-row" role="radiogroup" aria-label="Mode">
        {modes
          .filter((m) => modesFor(game.board.kind).includes(m.id))
          .map((m) => (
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
      <p className="mode-rules">{describeLevel(level)}</p>
    </div>
  )
}
