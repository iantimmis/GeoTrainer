import { useEffect, useRef, useState } from 'react'
import { levels, type Level } from '../game/modes'
import { saveRound, sortRecord } from '../game/sort'
import { CENTS, describeOff, makeQuestion, PLAYERS, pitchOf, type TuningQuestion } from '../game/tuning'
import type { GameDefinition } from '../game/types'
import { BackLink } from './BackLink'
import { audio, playNote } from './violin'
import './GameScreen.css'
import './RunControls.css'
import './SortScreen.css'
import './MapBoard.css'
import './PuzzleScreen.css'
import './TuningScreen.css'

const NOTE = 1.1
const GAP = 0.3
const LETTERS = ['A', 'B', 'C', 'D']
const LEVEL_KEY = 'memtrainer.tuningLevel'

/** A wavy line for a player: tight and even while playing, flat when quiet. */
function Wave({ live, off }: { live: boolean; off?: number }) {
  const cycles = off === undefined ? 9 : 9 * 2 ** (off / 400)
  const d = Array.from({ length: 121 }, (_, i) => {
    const x = (i / 120) * 200
    const y = live || off !== undefined ? 12 + Math.sin((i / 120) * cycles * Math.PI * 2) * 8 : 12
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
  }).join('')
  return (
    <svg
      className={`tuning-wave${live ? ' is-live' : ''}`}
      viewBox="0 0 200 24"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}

/**
 * Ear training: four players play the same note, but one is a little out of
 * tune. Listen, then pick the odd one out.
 */
export function TuningScreen({ game }: { game: GameDefinition }) {
  const count = game.board.kind === 'tuning' ? game.board.count : 10
  const [level, setLevel] = useState<Level>(() => {
    const kept = localStorage.getItem(LEVEL_KEY)
    return kept === 'normal' || kept === 'hard' ? kept : 'easy'
  })
  const [question, setQuestion] = useState<TuningQuestion>(() => makeQuestion(level))
  const [at, setAt] = useState(0)
  const [score, setScore] = useState(0)
  const [heard, setHeard] = useState(false)
  const [playing, setPlaying] = useState<number>()
  const [picked, setPicked] = useState<number>()
  const [before, setBefore] = useState<ReturnType<typeof sortRecord>>()
  const timers = useRef<number[]>([])
  const key = `${game.id}-${level}`
  const record = sortRecord(key)
  const done = at >= count
  const answered = picked !== undefined

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    setPlaying(undefined)
  }
  useEffect(() => stop, [])

  /** Plays one player, or all four in turn, lighting each row as it sounds. */
  const play = (only?: number) => {
    stop()
    const ctx = audio()
    const who = only === undefined ? [...Array(PLAYERS).keys()] : [only]
    who.forEach((p, i) => {
      const start = ctx.currentTime + 0.05 + i * (NOTE + GAP)
      playNote(ctx, pitchOf(question, p), start, NOTE)
      timers.current.push(window.setTimeout(() => setPlaying(p), (0.05 + i * (NOTE + GAP)) * 1000))
    })
    timers.current.push(window.setTimeout(() => setPlaying(undefined), who.length * (NOTE + GAP) * 1000))
    setHeard(true)
  }

  const pick = (p: number) => {
    if (answered || !heard) return
    stop()
    setPicked(p)
    if (p === question.odd) setScore((s) => s + 1)
  }

  const next = () => {
    const last = at + 1 === count
    if (last) setBefore(saveRound(key, score, count))
    setAt(at + 1)
    setQuestion(makeQuestion(level))
    setPicked(undefined)
    setHeard(false)
  }

  const restart = (l = level) => {
    stop()
    setLevel(l)
    localStorage.setItem(LEVEL_KEY, l)
    setQuestion(makeQuestion(l))
    setAt(0)
    setScore(0)
    setPicked(undefined)
    setHeard(false)
    setBefore(undefined)
  }

  // Keys: Space plays the group, 1 to 4 or A to D picks a player, Enter moves on.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || done) return
      if (e.key === ' ' && !answered) {
        e.preventDefault()
        play()
      }
      const n = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase())
      if (n >= 0 && e.key.length === 1) pick(n)
      if (e.key === 'Enter' && answered) next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const verdict = answered && (picked === question.odd ? 'Right.' : `It was ${LETTERS[question.odd]}.`)

  return (
    <div className={`game tuning-game${done ? ' is-done' : ''}`}>
      <section className="game-board is-tuning" aria-label="Players">
        {done ? (
          <div className="puzzle-card tuning-card" role="status">
            <p className="sort-score tabular">
              {score}
              <span className="sort-score-of">/{count}</span>
            </p>
            <p className="run-verdict">{score === count ? 'A perfect ear.' : `${score} of ${count} found.`}</p>
            {before !== undefined && score > before.best && <p className="run-moment-best">New best</p>}
            <button type="button" className="run-button is-primary" onClick={() => restart()} autoFocus>
              New round
            </button>
          </div>
        ) : (
          <div className="tuning-card">
            <p className="tuning-ask">One of these four is out of tune.</p>
            <p className="tuning-which">{answered ? verdict : 'Which one?'}</p>
            <p className="tuning-detail">
              {answered
                ? `${LETTERS[question.odd]} was ${describeOff(question.cents)}.`
                : heard
                  ? 'Pick the odd one out, or listen again.'
                  : 'Press play to hear them in turn.'}
            </p>
            <ol className="tuning-dots" aria-label={`Group ${at + 1} of ${count}`}>
              {Array.from({ length: count }, (_, i) => (
                <li key={i} className={i < at ? 'is-past' : i === at ? 'is-now' : undefined} />
              ))}
            </ol>
            <ul className="tuning-players">
              {LETTERS.map((letter, p) => {
                const state = answered ? (p === question.odd ? ' is-odd' : p === picked ? ' is-wrong' : ' is-fine') : ''
                return (
                  <li key={letter} className={`tuning-player${state}${playing === p ? ' is-playing' : ''}`}>
                    <button
                      type="button"
                      className="tuning-pick"
                      onClick={() => pick(p)}
                      disabled={!heard || answered}
                      aria-label={`Player ${letter} is out of tune`}
                    >
                      {letter}
                    </button>
                    <Wave live={playing === p} off={answered && p === question.odd ? question.cents * 4 : undefined} />
                    <button
                      type="button"
                      className="tuning-solo"
                      onClick={() => play(p)}
                      disabled={!heard}
                      aria-label={`Hear player ${letter} alone`}
                    >
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M5 3.5v9l7-4.5z" />
                      </svg>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="tuning-actions">
              {answered ? (
                <button type="button" className="run-button is-primary" onClick={next} autoFocus>
                  {at + 1 === count ? 'See score' : 'Next group'}
                </button>
              ) : (
                <button type="button" className="run-button is-primary" onClick={() => play()}>
                  {heard ? 'Play again' : 'Play'}
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      <aside className="run-panel">
        <header className="run-head">
          <BackLink />
          <h1 className="run-title">{game.region?.family ?? game.title}</h1>
          <p className="choice-rules">
            Four players play the same note, and one of them is {CENTS[level]} cents out of tune. Listen, then pick the
            odd one out. A round has {count} groups. Press Space to play, and A to D to pick.
          </p>
          <div className="tuning-levels" role="group" aria-label="Difficulty">
            {levels.map((l) => (
              <button
                key={l.id}
                type="button"
                className="map-view-button"
                aria-pressed={level === l.id}
                onClick={() => restart(l.id)}
              >
                {l.label} {CENTS[l.id]}¢
              </button>
            ))}
          </div>
          <p className="choice-rules">
            Medals: {Math.ceil(count * 0.7)} right on Easy, Normal and Hard, and a star for a perfect round on Hard.
          </p>
        </header>
        <div className="run-live">
          <p className="sort-score tabular">
            {score}
            <span className="sort-score-of">/{count}</span>
          </p>
          <div className="run-meta">
            <span className="tabular">{record.rounds === 0 ? 'No rounds yet' : `Best ${record.best}/${count}`}</span>
            <span className="tabular">{record.perfect > 0 && `${record.perfect} perfect`}</span>
          </div>
        </div>
      </aside>
    </div>
  )
}
