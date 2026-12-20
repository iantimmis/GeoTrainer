import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { dealPuzzles, isRight } from '../game/puzzles'
import { saveRound, sortRecord } from '../game/sort'
import type { GameDefinition } from '../game/types'
import { BackLink } from './BackLink'
import { PuzzleFigure } from './PuzzleFigure'
import './GameScreen.css'
import './RunControls.css'
import './SortScreen.css'
import './PuzzleScreen.css'

type PuzzleBoard = Extract<GameDefinition['board'], { kind: 'puzzles' }>

/** Tries on each puzzle before the answer is shown. */
const TRIES = 2

/**
 * A round of worked puzzles, one at a time: type an answer, get two tries, then
 * see how it's done before the next one.
 */
export function PuzzleScreen({ game }: { game: GameDefinition }) {
  const board = game.board as PuzzleBoard
  const [round, setRound] = useState(0)
  const deck = useMemo(
    () => dealPuzzles(board.puzzles, board.count),
    // A new round deals a new set.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round, board],
  )
  const [at, setAt] = useState(0)
  const [typed, setTyped] = useState('')
  const [tries, setTries] = useState(TRIES)
  const [state, setState] = useState<'asking' | 'right' | 'shown'>('asking')
  const [score, setScore] = useState(0)
  const [before, setBefore] = useState<ReturnType<typeof sortRecord>>()
  const input = useRef<HTMLInputElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const done = at >= deck.length
  const puzzle = deck[at]
  const record = sortRecord(game.id)

  useEffect(() => {
    if (state === 'asking') input.current?.focus()
    else next.current?.focus()
  }, [state, at])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!puzzle || state !== 'asking' || typed.trim() === '') return
    if (isRight(puzzle, typed)) {
      setState('right')
      setScore((s) => s + 1)
    } else if (tries > 1) {
      setTries(tries - 1)
      setTyped('')
    } else setState('shown')
  }

  const advance = () => {
    const last = at + 1 === deck.length
    if (last) setBefore(saveRound(game.id, score, deck.length))
    setAt(at + 1)
    setTyped('')
    setTries(TRIES)
    setState('asking')
  }

  const again = () => {
    setRound((r) => r + 1)
    setAt(0)
    setScore(0)
    setBefore(undefined)
  }

  return (
    <div className={`game puzzle-game${done ? ' is-done' : ''}`}>
      <section className="game-board is-puzzles" aria-label="Puzzle">
        {done ? (
          <div className="puzzle-card puzzle-summary" role="status">
            <p className="sort-score tabular">
              {score}
              <span className="sort-score-of">/{deck.length}</span>
            </p>
            <p className="run-verdict">
              {score === deck.length ? 'Every one right.' : `${score} of ${deck.length} right.`}
            </p>
            {before !== undefined && score > before.best && <p className="run-moment-best">New best</p>}
            <button type="button" className="run-button is-primary" onClick={again} autoFocus>
              New round
            </button>
          </div>
        ) : (
          <div className={`puzzle-card is-${state}`}>
            <p className="run-prompt-label tabular">
              Puzzle {at + 1} of {deck.length}
            </p>
            <p className="puzzle-prompt">{puzzle.prompt}</p>
            {puzzle.figure && <PuzzleFigure figure={puzzle.figure} />}
            {state === 'asking' ? (
              <form className="puzzle-answer" onSubmit={submit}>
                <input
                  ref={input}
                  className="run-input"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder="Your answer"
                  aria-label="Your answer"
                  inputMode="decimal"
                  autoComplete="off"
                />
                <button type="submit" className="run-button is-primary">
                  Check
                </button>
                <span className="puzzle-tries">{tries === TRIES ? `${TRIES} tries` : 'Not quite. Last try.'}</span>
              </form>
            ) : (
              <div className="puzzle-reveal" role="status">
                <p className="puzzle-verdict">{state === 'right' ? 'Right.' : `The answer is ${puzzle.answers[0]}.`}</p>
                <p className="puzzle-why">{puzzle.why}</p>
                <button ref={next} type="button" className="run-button is-primary" onClick={advance}>
                  {at + 1 === deck.length ? 'See score' : 'Next puzzle'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <aside className="run-panel">
        <header className="run-head">
          <BackLink />
          <h1 className="run-title">{game.region?.family ?? game.title}</h1>
          <p className="choice-rules">
            {board.count} puzzles a round, from a bank of {board.puzzles.length}. Two tries each, then the working.
          </p>
          <p className="choice-rules">
            Medals: bronze for a round, silver for {Math.ceil(board.count * 0.7)} right, gold for a perfect round, and a
            star for three.
          </p>
        </header>
        <div className="run-live">
          <p className="sort-score tabular">
            {score}
            <span className="sort-score-of">/{deck.length}</span>
          </p>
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
