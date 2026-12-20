import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { formatTime } from '../game/time'
import type { Level, Mode } from '../game/modes'
import { goalOf, type GameDefinition } from '../game/types'
import { useClock, useRun } from '../game/useRun'
import { BackLink } from './BackLink'
import { choicesFor } from './choices'
import { DragTray } from './DragTray'
import { FlagBoard } from './FlagBoard'
import { GalleryBoard } from './GalleryBoard'
import { nextOpen, shuffled } from './flagCursor'
import { MapStage } from './MapStage'
import { ModelBoard } from './ModelBoard'
import { MEDAL_NAMES, rememberRegion, type RunRecord } from '../game/records'
import { RecordBadge } from './RecordBadge'
import { RunControls } from './RunControls'
import { OutlineShape } from './OutlineBoard'
import { RecallBoard } from './RecallBoard'
import { useOutlines } from './useOutlines'
import { SplitName } from './SplitName'
import { TableBoard } from './TableBoard'
import { useKeyboardInset } from './useKeyboardInset'
import { advanceTour, tourPosition } from '../game/tour'
import { hrefFor } from '../app/router'
import { regionsOf } from '../games'
import './GameScreen.css'

/** How a new best beat the old one: "+4 correct", "3.2 s faster", or the first run on record. */
function improvement(now: RunRecord, before: RunRecord | undefined): string {
  if (!before) return 'New best, your first on record'
  if (now.correct > before.correct) return `New best, +${now.correct - before.correct} correct`
  const saved = before.ms - now.ms
  return `New best, ${saved < 60_000 ? `${(saved / 1000).toFixed(1)} s` : formatTime(saved)} faster`
}

const capitalized = (word: string) => word[0].toUpperCase() + word.slice(1)

/** "a state", "an element". */
const article = (noun: string) => (/^[aeiou]/i.test(noun) ? 'an' : 'a')

export function GameScreen({ game, mode, level }: { game: GameDefinition; mode: Mode; level: Level }) {
  // The hub reopens the region of a family (Countries, Flags…) you were last on.
  useEffect(() => {
    if (game.region) rememberRegion(game.region.family, game.id)
  }, [game])
  const isFlags = game.board.kind === 'flags'
  // Some picture walls draw from data that loads on demand; the page waits for it.
  const prepare = game.board.kind === 'flags' ? game.board.ready : undefined
  const [prepared, setPrepared] = useState(!prepare)
  useEffect(() => {
    if (!prepare) return
    let live = true
    prepare().then(() => live && setPrepared(true))
    return () => {
      live = false
    }
  }, [prepare])
  // What each picture on a flag wall is called: a flag, or an outline.
  const flagItem = (game.board.kind === 'flags' && game.board.item) || 'flag'
  const isClick = mode === 'click'
  const isDrag = mode === 'drag'
  const isOutline = mode === 'outline'
  // No map: the names fill a list of blanks instead of a board.
  const isRecall = mode === 'recall'
  // Outline mode is multiple choice too, with a shape in place of a flag.
  const isChoice = mode === 'choice' || isOutline
  // Drag mode: the chip picked up by a tap, and the place under a dragged chip.
  const [held, setHeld] = useState<string>()
  const [hover, setHover] = useState<string>()
  // Flags (and click prompts) come one at a time, in a shuffled order so position gives nothing away.
  const [order, setOrder] = useState(() => shuffled(game.places))
  const [cursor, setCursor] = useState<string>()
  const [wrong, setWrong] = useState<string>()
  const asksOne = isClick || isFlags || isOutline
  const {
    run,
    rules,
    typed,
    found,
    finished,
    target,
    tries,
    best,
    bestBefore,
    result,
    newBest,
    newMedals,
    type,
    submit,
    attempt,
    giveUp,
    timeUp,
    restart,
  } = useRun(game, {
    mode,
    level,
    pickTarget: asksOne ? (resolved) => nextOpen(order, isClick ? undefined : cursor, resolved) : undefined,
  })
  const clock = useClock(run, rules.timeLimitMs, timeUp)
  const remaining = rules.timeLimitMs === undefined ? undefined : Math.max(0, rules.timeLimitMs - clock)
  const input = useRef<HTMLInputElement>(null)
  // On a phone the live strip is pinned over the bottom of the page: the page keeps room for it below the board.
  const live = useRef<HTMLDivElement>(null)
  const [liveHeight, setLiveHeight] = useState(0)
  useEffect(() => {
    const el = live.current
    if (!el) return
    const observer = new ResizeObserver(() => setLiveHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useKeyboardInset()

  // Multiple choice: four names for the flag on screen, and the ones already ruled out for it.
  const region =
    game.board.kind === 'flags'
      ? game.board.region
      : game.board.kind === 'map'
        ? game.board.outlines?.region
        : undefined
  const outlines = useOutlines(isOutline && game.board.kind === 'map' ? game.board.outlines?.load : undefined)
  const options = useMemo(
    () => (isChoice && target ? choicesFor(target, game.places, 4, region) : []),
    [isChoice, target, game.places, region],
  )
  const [ruledOut, setRuledOut] = useState<{ target?: string; ids: string[] }>({ ids: [] })
  const struck = ruledOut.target === target ? ruledOut.ids : []
  const choose = (id: string) => {
    if (!target || finished || struck.includes(id)) return
    if (!attempt(target, id)) setRuledOut({ target, ids: [...struck, id] })
  }

  useEffect(() => {
    if (!isChoice || finished) return
    // Number keys 1–4 pick an option.
    const onKey = (e: KeyboardEvent) => {
      const option = options[Number(e.key) - 1]
      if (option && !e.metaKey && !e.ctrlKey && !e.altKey) choose(option.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const skip = () => {
    setCursor(nextOpen(order, target, found, true))
    type('')
    input.current?.focus()
  }

  useEffect(() => {
    if (!finished) input.current?.focus()
  }, [finished])

  const names = new Map(game.places.map((p) => [p.id, p.name]))
  const hints = new Map(game.places.map((p) => [p.id, p.hint]))
  const latest = run.splits.at(-1)?.id
  const missed = game.places.filter((p) => !found.has(p.id)).sort((a, b) => a.name.localeCompare(b.name))
  // Red is only for places answered wrong and given away; whatever was never reached ends gray.
  const shownMissed = new Set(run.forfeited)
  const skipped = new Set(finished ? missed.filter((p) => !shownMissed.has(p.id)).map((p) => p.id) : [])

  // A tour (every country's borders) moves on to its next game when a run ends.
  const tour = game.region?.tour ? { family: game.region.family, ids: regionsOf(game).map((g) => g.id) } : undefined
  const position = tour && tourPosition(tour.family, tour.ids, game.id)
  const next = () => {
    if (!tour) return
    const id = advanceTour(tour.family, tour.ids, game.id)
    window.location.replace(hrefFor({ name: 'play', gameId: id, mode, level }))
  }
  // A clean sweep moves on by itself after a moment; a miss waits, so the answers can be read.
  const complete = finished && missed.length === 0
  useEffect(() => {
    if (!tour || !complete) return
    const timer = window.setTimeout(next, 1600)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complete])

  /** A new run deals a new order, so prompts, flags and name chips never repeat a run's sequence. */
  const playAgain = () => {
    setOrder(shuffled(game.places))
    setCursor(undefined)
    setHeld(undefined)
    setWrong(undefined)
    restart()
  }

  /** Put the name `expected` on the place `id`, flashing the place when it's wrong. */
  const place = (expected: string, id: string) => {
    if (attempt(expected, id)) return
    setWrong(id)
    window.setTimeout(() => setWrong((w) => (w === id ? undefined : w)), 600)
  }

  /** A click on a place answers the click prompt, or drops the chip picked up by a tap. */
  const pick = (id: string) => {
    if (isClick && target) place(target, id)
    if (isDrag && held) {
      place(held, id)
      setHeld(undefined)
    }
  }

  // Drag mode offers a handful of names at a time, refilling as they are placed.
  const chips = isDrag ? order.filter((p) => !found.has(p.id) && !run.forfeited.includes(p.id)).slice(0, 6) : []

  if (!prepared) return null

  return (
    <div
      className={`game game-${run.status} game-mode-${mode}`}
      style={{ '--live-height': `${liveHeight}px` } as CSSProperties}
    >
      <section className={`game-board is-${isRecall ? 'recall' : game.board.kind}`} aria-label="Board">
        {isOutline && !finished && (
          <div className="outline-stage">
            <OutlineShape key={target} className="outline-shape" paths={target ? outlines?.get(target) : undefined} />
          </div>
        )}
        {isRecall && (
          <RecallBoard
            places={game.places}
            found={found}
            latest={latest}
            missed={shownMissed}
            skipped={skipped}
            group={game.board.kind === 'map' ? game.board.outlines?.region : undefined}
          />
        )}
        {game.board.kind === 'map' && !(isOutline && !finished) && !isRecall && (
          <MapStage
            load={game.board.load}
            globe={game.board.globe}
            blank={mode === 'blank'}
            places={game.places}
            found={found}
            latest={latest}
            missed={shownMissed}
            skipped={skipped}
            wrong={wrong}
            highlight={hover}
            borders={rules.borders}
            onPick={(isClick || isDrag) && !finished ? pick : undefined}
          />
        )}
        {game.board.kind === 'flags' && (
          <FlagBoard
            order={order}
            flagUrl={game.board.flagUrl}
            item={flagItem}
            found={found}
            current={isClick || isDrag ? undefined : target}
            latest={latest}
            missed={shownMissed}
            skipped={skipped}
            wrong={wrong}
            highlight={hover}
            picking={isClick || isDrag}
            onSelect={(id) => {
              if (isClick || isDrag) return pick(id)
              setCursor(id)
              input.current?.focus()
            }}
          />
        )}
        {game.board.kind === 'gallery' && (
          <GalleryBoard
            places={game.places}
            imageUrl={game.board.imageUrl}
            label={game.board.label}
            found={found}
            latest={latest}
            missed={shownMissed}
            skipped={skipped}
            wrong={wrong}
            highlight={hover}
            reveal={
              game.board.photos
                ? ({ easy: 'picture', normal: 'picture', hard: 'none' } as const)[level]
                : game.board.picturesByLevel
                  ? ({ easy: 'picture', normal: 'silhouette', hard: 'none' } as const)[level]
                  : rules.borders
                    ? 'silhouette'
                    : 'none'
            }
            photos={game.board.photos}
            onPick={(isClick || isDrag) && !finished ? pick : undefined}
          />
        )}
        {game.board.kind === 'model' && !isRecall && (
          <ModelBoard
            load={game.board.load}
            places={game.places}
            found={found}
            latest={latest}
            missed={shownMissed}
            skipped={skipped}
            wrong={wrong}
            highlight={hover}
            tints={rules.borders}
            reveal={finished}
            onPick={(isClick || isDrag) && !finished ? pick : undefined}
          />
        )}
        {game.board.kind === 'table' && (
          <TableBoard
            places={game.places}
            columns={game.board.columns}
            aspect={game.board.aspect}
            spacerAfter={game.board.spacerAfter}
            cell={game.board.cell}
            found={found}
            latest={latest}
            missed={shownMissed}
            skipped={skipped}
            wrong={wrong}
            highlight={hover}
            labels={rules.borders}
            onPick={(isClick || isDrag) && !finished ? pick : undefined}
          />
        )}
      </section>

      <aside className="run-panel">
        <header className="run-head">
          <BackLink />
          <h1 className="run-title">{game.region?.family ?? game.title}</h1>
          {position && (
            <p className="run-tour tabular">
              {capitalized(game.region?.unit ?? game.noun)} {position.at} of {position.of}
            </p>
          )}
          <RunControls key={newMedals.join()} game={game} mode={mode} level={level} locked={run.status === 'running'} />
        </header>

        <div className="run-live" ref={live}>
          <p className={`run-clock tabular${remaining !== undefined ? ' is-countdown' : ''}`} aria-live="off">
            {formatTime(remaining ?? clock)}
          </p>

          <div className="run-meta">
            <span className="tabular">
              <strong>{found.size}</strong> / {goalOf(game)}
            </span>
            <span className={`run-best tabular${best === undefined ? ' is-empty' : ''}${newBest ? ' is-new' : ''}`}>
              {best === undefined ? 'No best yet' : <RecordBadge record={best} />}
            </span>
          </div>

          {!finished && isClick ? (
            <div className="run-prompt">
              <p className="run-prompt-label">{isFlags ? `Click the ${flagItem} of` : 'Click'}</p>
              <p className="run-prompt-name" aria-live="polite">
                {target ? names.get(target) : ''}
              </p>
              <div className="run-prompt-foot">
                <span className="run-tries">
                  {`${rules.triesPerPlace - tries} ${rules.triesPerPlace - tries === 1 ? 'try' : 'tries'} left`}
                </span>
                <button type="button" className="run-button" onClick={giveUp} disabled={run.status !== 'running'}>
                  Give up
                </button>
              </div>
            </div>
          ) : !finished && isDrag ? (
            <div className="run-prompt">
              <p className="run-prompt-label">Drag each name onto its {isFlags ? 'flag' : game.noun}</p>
              <DragTray chips={chips} held={held} onHold={setHeld} onDrop={place} onHover={setHover} />
              <div className="run-prompt-foot">
                <span className="run-tries">
                  {`${rules.triesPerPlace} ${rules.triesPerPlace === 1 ? 'try' : 'tries'} per name`}
                </span>
                <button type="button" className="run-button" onClick={giveUp} disabled={run.status !== 'running'}>
                  Give up
                </button>
              </div>
            </div>
          ) : !finished && isChoice ? (
            <div className="run-prompt">
              <p className="run-prompt-label">Which {isOutline ? game.noun : 'country'} is this?</p>
              {isOutline && target && (
                // On a phone the board sits below the fold, so the outline is repeated beside the options.
                <OutlineShape key={target} className="choice-outline" paths={outlines?.get(target)} />
              )}
              {target && game.board.kind === 'flags' && (
                // On a phone the board sits below the fold, so the flag is repeated beside the options.
                <img key={target} className="choice-flag" src={game.board.flagUrl(target)} alt="The flag to name" />
              )}
              <ol className="choice-list" aria-label="Options">
                {options.map((o, i) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      className={`choice-option${struck.includes(o.id) ? ' is-struck' : ''}`}
                      onClick={() => choose(o.id)}
                      disabled={struck.includes(o.id)}
                    >
                      <kbd className="choice-key tabular">{i + 1}</kbd>
                      <span className="choice-name">{o.name}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="run-prompt-foot">
                <span className="run-tries">
                  {`${rules.triesPerPlace - tries} ${rules.triesPerPlace - tries === 1 ? 'try' : 'tries'} left`}
                </span>
                <span className="choice-actions">
                  <button type="button" className="run-button" onClick={skip}>
                    Skip
                  </button>
                  <button type="button" className="run-button" onClick={giveUp} disabled={run.status !== 'running'}>
                    Give up
                  </button>
                </span>
              </div>
            </div>
          ) : !finished ? (
            <form
              className="run-entry"
              onSubmit={(e) => {
                e.preventDefault()
                // On a flag, Enter with a wrong or empty answer moves on to the next flag.
                if (!submit() && isFlags) skip()
              }}
            >
              <label className="visually-hidden" htmlFor="answer">
                {isFlags ? 'Name the highlighted flag' : `Type ${article(game.noun)} ${game.noun}`}
              </label>
              <input
                id="answer"
                ref={input}
                className="run-input"
                value={typed}
                onChange={(e) => type(e.target.value)}
                placeholder={isFlags ? `Name this ${flagItem}` : `Type ${article(game.noun)} ${game.noun}`}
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
                {run.status === 'timeUp' && 'Time’s up. '}
                {run.status === 'complete' ? 'Complete.' : `${found.size} of ${goalOf(game)} named.`}
              </p>
              {(newBest || newMedals.length > 0) && (
                <div className="run-moment">
                  {newBest && result && <p className="run-moment-best">{improvement(result, bestBefore)}</p>}
                  {newMedals.length > 0 && (
                    <p className="run-moment-medals">{newMedals.map((m) => MEDAL_NAMES[m]).join(' and ')} won</p>
                  )}
                </div>
              )}
              {tour ? (
                <span className="run-actions">
                  <button type="button" className="run-button" onClick={playAgain}>
                    Play again
                  </button>
                  <button type="button" className="run-button is-primary" onClick={next} autoFocus>
                    Next {game.region?.unit ?? game.noun}
                  </button>
                </span>
              ) : (
                <button type="button" className="run-button is-primary" onClick={playAgain} autoFocus>
                  Play again
                </button>
              )}
            </div>
          )}
        </div>

        {finished && missed.length > 0 && (
          <section className="run-missed" aria-labelledby="missed-title">
            <h2 id="missed-title" className="run-section-title">
              {/* With a goal, a finished run missed nothing: these are the others that also count. */}
              {game.goal && run.status === 'complete' ? 'Also counts' : 'Missed'}
            </h2>
            <ul className="missed-list">
              {/* Wrong answers first, in red, then the ones never reached, in gray. */}
              {[...missed.filter((p) => shownMissed.has(p.id)), ...missed.filter((p) => !shownMissed.has(p.id))].map(
                (p) => (
                  <li key={p.id} className={shownMissed.has(p.id) ? 'is-wrong' : 'is-skipped'}>
                    {p.name}
                    {p.hint && <span className="split-hint">{p.hint}</span>}
                  </li>
                ),
              )}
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
                    <SplitName name={names.get(s.id) ?? s.id} hint={hints.get(s.id)} animate={i === 0 && !finished} />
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
