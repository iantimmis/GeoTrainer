import { useState } from 'react'
import { hrefFor } from '../app/router'
import { describeLevel, levels, modes, playableModes, type Level, type Mode } from '../game/modes'
import { getRecord, lastPlayed } from '../game/records'
import { formatRecord } from '../game/time'
import type { GameDefinition } from '../game/types'
import { BackLink } from '../play/BackLink'
import './Setup.css'

/** Choose how to play a game before the run starts. */
export function Setup({ game }: { game: GameDefinition }) {
  const total = game.places.length
  const last = lastPlayed(game.id, total)
  const [mode, setMode] = useState<Mode>(last && playableModes.includes(last.mode) ? last.mode : 'type')
  const [level, setLevel] = useState<Level>(last?.level ?? 'easy')
  const start = hrefFor({ name: 'play', gameId: game.id, mode, level })

  return (
    <div className="setup">
      <header className="setup-head">
        <BackLink />
        <h1 className="setup-title">{game.title}</h1>
      </header>

      <form
        className="setup-form"
        onSubmit={(e) => {
          e.preventDefault()
          window.location.hash = start
        }}
      >
        <fieldset className="setup-group">
          <legend className="setup-legend">Mode</legend>
          {modes
            .filter((m) => playableModes.includes(m.id))
            .map((m) => (
              <label key={m.id} className="setup-option">
                <input type="radio" name="mode" value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} />
                <span className="setup-option-label">{m.label}</span>
                <span className="setup-option-blurb">{m.blurb}</span>
              </label>
            ))}
        </fieldset>

        <fieldset className="setup-group">
          <legend className="setup-legend">Difficulty</legend>
          {levels.map((l) => {
            const record = getRecord(game.id, mode, l.id, total)
            return (
              <label key={l.id} className="setup-option">
                <input type="radio" name="level" value={l.id} checked={level === l.id} onChange={() => setLevel(l.id)} />
                <span className="setup-option-label">{l.label}</span>
                <span className="setup-option-blurb">{describeLevel(l.id)}</span>
                <span className={`setup-option-best tabular${record ? '' : ' is-empty'}`}>
                  {record ? formatRecord(record) : 'no run yet'}
                </span>
              </label>
            )
          })}
        </fieldset>

        <button type="submit" className="run-button is-primary setup-start" autoFocus>
          Start
        </button>
      </form>
    </div>
  )
}
