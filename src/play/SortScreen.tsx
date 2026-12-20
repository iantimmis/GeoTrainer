import { useEffect, useMemo, useState } from 'react'
import { deal, marks, saveRound, sorted, sortRecord } from '../game/sort'
import type { GameDefinition, SortItem } from '../game/types'
import { BackLink } from './BackLink'
import { SortMap } from './SortMap'
import './GameScreen.css'
import './RunControls.css'
import './SortScreen.css'

type SortBoard = Extract<GameDefinition['board'], { kind: 'sort' }>

/**
 * Put a round of items in order one at a time: each one comes up on its own
 * and is locked into a slot before the next is shown, so you can't shuffle
 * them once placed. The right order and a map come at the end.
 */
export function SortScreen({ game }: { game: GameDefinition }) {
  const board = game.board as SortBoard
  const [round, setRound] = useState(0)
  const hand = useMemo(
    () => deal(board.items, board.count, board.minGap),
    // A new round deals a new hand.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round, board],
  )
  const [slots, setSlots] = useState<(SortItem | undefined)[]>(() => Array(board.count).fill(undefined))
  const [before, setBefore] = useState<ReturnType<typeof sortRecord>>()
  const placed = slots.filter(Boolean).length
  const current = hand[placed]
  const done = placed === hand.length
  const right = done ? marks(slots, hand) : []
  const score = right.filter(Boolean).length
  const order = sorted(hand)
  const record = sortRecord(game.id)

  const place = (i: number) => {
    if (!current || slots[i]) return
    const next = slots.slice()
    next[i] = current
    setSlots(next)
    if (placed + 1 === hand.length) setBefore(saveRound(game.id, marks(next, hand).filter(Boolean).length, hand.length))
  }

  const again = () => {
    setRound((r) => r + 1)
    setSlots(Array(board.count).fill(undefined))
    setBefore(undefined)
  }

  // Number keys pick a slot; Enter starts the next round once this one is done.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (!done && n >= 1 && n <= board.count) place(n - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const newBest = done && before !== undefined && score > before.best

  return (
    <div className={`game sort-game${done ? ' is-done' : ''}`}>
      <section className="game-board is-sort" aria-label="Board">
        <div className="sort-stage">
          <ol className="sort-ladder" aria-label={`${board.ends[0]} to ${board.ends[1]}`}>
            <li className="sort-end" aria-hidden="true">
              {board.ends[0]}
            </li>
            {slots.map((item, i) => (
              <li
                key={i}
                className={`sort-slot${item ? ' is-filled' : ''}${done ? (right[i] ? ' is-right' : ' is-wrong') : ''}`}
              >
                <span className="sort-number tabular">{i + 1}</span>
                {item ? (
                  <span className="sort-item">
                    {item.flag && <img className="sort-flag" src={item.flag} alt="" />}
                    {item.name}
                  </span>
                ) : (
                  <button type="button" className="sort-place" onClick={() => place(i)} disabled={!current}>
                    Place {current?.name} here
                  </button>
                )}
                {done && (
                  <span className="sort-answer">
                    {!right[i] && <span className="sort-answer-name">{order[i].name}</span>}
                    <span className="sort-answer-value tabular">{board.format(order[i].value)}</span>
                  </span>
                )}
              </li>
            ))}
            <li className="sort-end" aria-hidden="true">
              {board.ends[1]}
            </li>
          </ol>
          {done && <SortMap order={order} />}
        </div>
      </section>

      <aside className="run-panel">
        <header className="run-head">
          <BackLink />
          <h1 className="run-title">{game.region?.family ?? game.title}</h1>
          <p className="choice-rules">
            Each {game.noun} comes up on its own. Lock it into a slot from {board.ends[0].toLowerCase()} to{' '}
            {board.ends[1].toLowerCase()} before you see the next. Number keys work too.
          </p>
          <p className="choice-rules">
            Medals: bronze for a round, silver for {Math.ceil(board.count * 0.7)} right, gold for a perfect round, and a
            star for three.
          </p>
        </header>
        <div className="run-live">
          {done ? (
            <div className="run-result" role="status">
              <p className="sort-score tabular">
                {score}
                <span className="sort-score-of">/{hand.length}</span>
              </p>
              <p className="run-verdict">
                {score === hand.length ? 'Perfect order.' : `${score} of ${hand.length} in the right place.`}
              </p>
              {newBest && <p className="run-moment-best">New best</p>}
              <button type="button" className="run-button is-primary" onClick={again} autoFocus>
                New round
              </button>
            </div>
          ) : (
            <div className="sort-current" aria-live="polite">
              <p className="run-prompt-label">
                Place {placed + 1} of {hand.length}
              </p>
              <p className="sort-current-name">
                {current?.flag && <img className="sort-flag is-large" src={current.flag} alt="" />}
                {current?.name}
              </p>
            </div>
          )}
          <div className="run-meta">
            <span className="tabular">
              {record.rounds === 0 ? 'No rounds yet' : `Best ${record.best}/${board.count}`}
            </span>
            <span className="tabular">{record.perfect > 0 && `${record.perfect} perfect`}</span>
          </div>
        </div>
      </aside>
    </div>
  )
}
