// Throwaway mockups of five ways to lay out the region, mode and difficulty
// controls, opened with ?design=1..5 (and &open=1 for a menu's open state).
// Not for merging: the chosen one gets built properly.
import type { ReactNode } from 'react'
import { hrefFor } from '../app/router'
import { describeLevel, levels, modes, modesFor, type Level, type Mode } from '../game/modes'
import { getRecord, medalsOf, type Medal } from '../game/records'
import type { GameDefinition } from '../game/types'
import { regionsOf } from '../games'
import './ControlsMockups.css'

export const mockDesign = Number(new URLSearchParams(window.location.search).get('design') ?? 0)
const mockOpen = new URLSearchParams(window.location.search).get('open') === '1'

interface Props {
  game: GameDefinition
  mode: Mode
  level: Level
}

const MEDAL_OF: Record<Level, { medal: Medal; name: string }> = {
  easy: { medal: 'easy', name: 'Bronze' },
  normal: { medal: 'normal', name: 'Silver' },
  hard: { medal: 'hard', name: 'Gold' },
}

const MODE_VERB: Record<Mode, string> = {
  type: 'typing names',
  click: 'clicking places',
  drag: 'dragging names',
  choice: 'picking from four',
  outline: 'naming outlines',
  recall: 'memory alone',
  blank: 'filling a blank map',
}

function useControls({ game, mode, level }: Props) {
  const href = (next: { gameId?: string; mode?: Mode; level?: Level }) =>
    `${window.location.search}${hrefFor({ name: 'play', gameId: next.gameId ?? game.id, mode: next.mode ?? mode, level: next.level ?? level })}`
  const regions = regionsOf(game)
  const offered = modes.filter((m) => modesFor(game.board).includes(m.id))
  // World maxes you out: a World medal covers every continent, and every continent together earns World.
  const world = regions.find((g) => g.region?.label === 'World')
  const parts = regions.filter((g) => g !== world)
  const own = (g: typeof game) => medalsOf(g.id, g.places.length)
  const medals = own(game)
  if (world && game !== world) own(world).forEach((m) => medals.add(m))
  if (world && game === world)
    for (const l of ['easy', 'normal', 'hard'] as const)
      if (parts.length && parts.every((g) => own(g).has(l))) medals.add(l)
  const covered = (l: Level) => (world && own(world).has(l) ? parts.length : parts.filter((g) => own(g).has(l)).length)
  const best = (l: Level) => getRecord(game.id, mode, l, game.places.length)
  const modeInfo = modes.find((m) => m.id === mode)!
  return { href, regions, offered, medals, best, modeInfo, covered, parts: parts.length, hasWorld: !!world }
}

function Chevron() {
  return (
    <svg className="mk-chevron" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3 4.5 6 7.5l3-3" />
    </svg>
  )
}

/** A medal disc (bronze, silver, gold) or the flawless star, filled when won. */
export function MedalIcon({ medal, won, size = 'md' }: { medal: Medal; won: boolean; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <svg className={`mk-medal is-${medal}${won ? ' is-won' : ''} is-${size}`} viewBox="0 0 16 16" aria-hidden="true">
      {medal === 'star' ? (
        <path d="M8 1.2 10 5.6l4.8.5-3.6 3.2 1 4.7L8 11.6 3.8 14l1-4.7L1.2 6.1 6 5.6z" />
      ) : (
        <>
          <circle cx="8" cy="8" r="6.2" />
          <circle className="mk-medal-inner" cx="8" cy="8" r="3.4" />
        </>
      )}
    </svg>
  )
}

/** One labelled medal: what it is, and how it is won. */
function MedalKey({ medal, won, name, how }: { medal: Medal; won: boolean; name: string; how: string }) {
  return (
    <li className={`mk-key${won ? ' is-won' : ''}`}>
      <MedalIcon medal={medal} won={won} />
      <span className="mk-key-name">{name}</span>
      <span className="mk-key-how">{won ? 'Won' : how}</span>
    </li>
  )
}

function MedalLegend({ medals }: { medals: ReadonlySet<Medal> }) {
  return (
    <ul className="mk-legend" aria-label="Medals for this game">
      <MedalKey medal="easy" won={medals.has('easy')} name="Bronze" how="Finish on Easy" />
      <MedalKey medal="normal" won={medals.has('normal')} name="Silver" how="Finish on Normal" />
      <MedalKey medal="hard" won={medals.has('hard')} name="Gold" how="Finish on Hard" />
      <MedalKey medal="star" won={medals.has('star')} name="Star" how="No wrong picks" />
    </ul>
  )
}

/** Regions add up to the world rather than to more medals. */
function WorldNote({ show }: { show: boolean }) {
  return show ? (
    <p className="mk-world-note">
      Finish the world on a difficulty and every continent gets that medal too. Finish every continent and the world
      gets it.
    </p>
  ) : null
}

function Menu({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className={`mk-menu${wide ? ' is-wide' : ''}`}>{children}</div>
}

/* 1. A sentence: three words you can change, and a medal legend that says how each is won. */
function SentenceDesign(props: Props) {
  const { href, regions, offered, medals, modeInfo, hasWorld } = useControls(props)
  return (
    <div className="mk mk-sentence-wrap">
      <p className="mk-sentence">
        Name {regions.length > 1 ? '' : 'every one '}
        {regions.length > 1 && (
          <span className="mk-word-wrap">
            <button className="mk-word">
              {props.game.region?.label === 'World' ? 'the world' : props.game.region?.label}
              <Chevron />
            </button>
          </span>
        )}{' '}
        by{' '}
        <span className="mk-word-wrap">
          <button className="mk-word">
            {MODE_VERB[props.mode]}
            <Chevron />
          </button>
          {mockOpen && (
            <Menu wide>
              {offered.map((m) => (
                <a key={m.id} className={`mk-option${m.id === props.mode ? ' is-on' : ''}`} href={href({ mode: m.id })}>
                  <span className="mk-option-name">{m.label}</span>
                  <span className="mk-option-note">{m.blurb}</span>
                </a>
              ))}
            </Menu>
          )}
        </span>{' '}
        on{' '}
        <span className="mk-word-wrap">
          <button className="mk-word">
            {levels.find((l) => l.id === props.level)?.label}
            <Chevron />
          </button>
        </span>
      </p>
      <p className="mk-rules">
        {modeInfo.blurb} {describeLevel(props.level, props.mode)}
      </p>
      <MedalLegend medals={medals} />
      <WorldNote show={hasWorld} />
    </div>
  )
}

/* 2. Three labelled pickers in one row; the difficulty menu carries each level's medal. */
function PickersDesign(props: Props) {
  const { href, regions, offered, medals, best, hasWorld } = useControls(props)
  const pickers = [
    regions.length > 1 && { label: 'Region', value: props.game.region?.label ?? '' },
    { label: 'Mode', value: offered.find((m) => m.id === props.mode)?.label ?? '' },
    { label: 'Difficulty', value: levels.find((l) => l.id === props.level)?.label ?? '', medal: true },
  ].filter(Boolean) as { label: string; value: string; medal?: boolean }[]
  return (
    <div className="mk">
      <div className="mk-pickers" style={{ gridTemplateColumns: `repeat(${pickers.length}, 1fr)` }}>
        {pickers.map((p) => (
          <div key={p.label} className="mk-picker-wrap">
            <span className="mk-picker-label">{p.label}</span>
            <button className="mk-picker">
              {p.medal && <MedalIcon medal={MEDAL_OF[props.level].medal} won={medals.has(props.level)} size="sm" />}
              <span>{p.value}</span>
              <Chevron />
            </button>
            {p.medal && mockOpen && (
              <Menu wide>
                {levels.map((l) => {
                  const record = best(l.id)
                  return (
                    <a
                      key={l.id}
                      className={`mk-option is-row${l.id === props.level ? ' is-on' : ''}`}
                      href={href({ level: l.id })}
                    >
                      <MedalIcon medal={MEDAL_OF[l.id].medal} won={medals.has(l.id)} />
                      <span className="mk-option-name">{l.label}</span>
                      <span className="mk-option-note">
                        {describeLevel(l.id, props.mode)} Finish it for {MEDAL_OF[l.id].name.toLowerCase()}.
                      </span>
                      <span className="mk-option-best tabular">
                        {record ? `${record.correct}/${record.total}` : ''}
                      </span>
                    </a>
                  )
                })}
              </Menu>
            )}
          </div>
        ))}
      </div>
      <p className="mk-medal-line">
        <span className="mk-medal-row">
          {(['easy', 'normal', 'hard', 'star'] as Medal[]).map((m) => (
            <MedalIcon key={m} medal={m} won={medals.has(m)} size="sm" />
          ))}
        </span>
        <span>
          {medals.size} of 4 medals. Finish a difficulty to win its medal; finish without a wrong pick for the star.
        </span>
      </p>
      <WorldNote show={hasWorld} />
    </div>
  )
}

/* 3. The title picks the region, modes are tabs, and difficulty is a medal ladder. */
function LadderDesign(props: Props) {
  const { href, regions, offered, medals, best, covered, parts, modeInfo, hasWorld } = useControls(props)
  return (
    <div className="mk">
      {regions.length > 1 && (
        <button className="mk-title-picker">
          <span>{props.game.title}</span>
          <Chevron />
        </button>
      )}
      <nav className="mk-tabs" aria-label="Mode">
        {offered.map((m) => (
          <a key={m.id} className={`mk-tab${m.id === props.mode ? ' is-on' : ''}`} href={href({ mode: m.id })}>
            {m.label}
          </a>
        ))}
      </nav>
      <ol className="mk-ladder" aria-label="Difficulty">
        {levels.map((l) => {
          const record = best(l.id)
          const won = medals.has(l.id)
          return (
            <li key={l.id}>
              <a className={`mk-rung${l.id === props.level ? ' is-on' : ''}`} href={href({ level: l.id })}>
                <MedalIcon medal={MEDAL_OF[l.id].medal} won={won} size="lg" />
                <span className="mk-rung-name">{l.label}</span>
                <span className="mk-rung-rules">{describeLevel(l.id, props.mode)}</span>
                <span className={`mk-rung-medal${won ? ' is-won' : ''}`}>
                  {won ? `${MEDAL_OF[l.id].name} won` : `Finish for ${MEDAL_OF[l.id].name.toLowerCase()}`}
                </span>
                <span className={`mk-rung-best tabular${record ? '' : ' is-none'}`}>
                  {props.game.region?.label === 'World' && !won && covered(l.id) > 0
                    ? `${covered(l.id)} of ${parts} continents`
                    : record
                      ? `${record.correct}/${record.total}`
                      : `No best in ${modeInfo.label}`}
                </span>
              </a>
            </li>
          )
        })}
      </ol>
      <p className={`mk-star-line${medals.has('star') ? ' is-won' : ''}`}>
        <MedalIcon medal="star" won={medals.has('star')} />
        {medals.has('star')
          ? 'Star won: a run with no wrong picks.'
          : 'Star: finish any level without a wrong click or pick.'}
      </p>
      <WorldNote show={hasWorld} />
    </div>
  )
}

/* 4. One summary line; the full choice opens only when you ask for it. */
function SummaryDesign(props: Props) {
  const { href, regions, offered, medals, hasWorld } = useControls(props)
  const parts = [
    regions.length > 1 && props.game.region?.label,
    offered.find((m) => m.id === props.mode)?.label,
    levels.find((l) => l.id === props.level)?.label,
  ].filter(Boolean)
  return (
    <div className="mk">
      <div className="mk-summary">
        <span className="mk-summary-text">{parts.join(' / ')}</span>
        <span className="mk-medal-row" aria-label={`${medals.size} of 4 medals`}>
          {(['easy', 'normal', 'hard', 'star'] as Medal[]).map((m) => (
            <MedalIcon key={m} medal={m} won={medals.has(m)} size="sm" />
          ))}
        </span>
        <button className="mk-change">{mockOpen ? 'Done' : 'Change'}</button>
      </div>
      {mockOpen && (
        <div className="mk-sheet">
          {regions.length > 1 && (
            <section>
              <h3 className="mk-sheet-title">Region</h3>
              <div className="mk-chips">
                {regions.map((g) => (
                  <a
                    key={g.id}
                    className={`mk-chip${g.id === props.game.id ? ' is-on' : ''}`}
                    href={href({ gameId: g.id })}
                  >
                    {g.region?.label}
                  </a>
                ))}
              </div>
            </section>
          )}
          <section>
            <h3 className="mk-sheet-title">Mode</h3>
            <div className="mk-chips">
              {offered.map((m) => (
                <a key={m.id} className={`mk-chip${m.id === props.mode ? ' is-on' : ''}`} href={href({ mode: m.id })}>
                  {m.label}
                </a>
              ))}
            </div>
          </section>
          <section>
            <h3 className="mk-sheet-title">Difficulty</h3>
            <div className="mk-chips">
              {levels.map((l) => (
                <a key={l.id} className={`mk-chip${l.id === props.level ? ' is-on' : ''}`} href={href({ level: l.id })}>
                  <MedalIcon medal={MEDAL_OF[l.id].medal} won={medals.has(l.id)} size="sm" />
                  {l.label}
                </a>
              ))}
            </div>
          </section>
          <section>
            <h3 className="mk-sheet-title">Medals</h3>
            <MedalLegend medals={medals} />
            <WorldNote show={hasWorld} />
          </section>
        </div>
      )}
    </div>
  )
}

/* 5. Setup happens on the board before the run; the panel keeps only the run. */
export function SetupBoard(props: Props) {
  const { href, regions, offered, medals, best, hasWorld } = useControls(props)
  return (
    <div className="mk-setup">
      <h2 className="mk-setup-title">Set up your run</h2>
      <div className="mk-setup-cols">
        {regions.length > 1 && (
          <section>
            <h3 className="mk-sheet-title">Region</h3>
            <ul className="mk-list">
              {regions.map((g) => (
                <li key={g.id}>
                  <a className={`mk-list-item${g.id === props.game.id ? ' is-on' : ''}`} href={href({ gameId: g.id })}>
                    <span className="mk-option-name">
                      {g.region?.label === 'World' ? 'The world' : g.title.replace(/^Countries of /, '')}
                    </span>
                    <span className="mk-option-note tabular">{g.places.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h3 className="mk-sheet-title">Mode</h3>
          <ul className="mk-list">
            {offered.map((m) => (
              <li key={m.id}>
                <a
                  className={`mk-list-item is-stacked${m.id === props.mode ? ' is-on' : ''}`}
                  href={href({ mode: m.id })}
                >
                  <span className="mk-option-name">{m.label}</span>
                  <span className="mk-option-note">{m.blurb}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="mk-sheet-title">Difficulty</h3>
          <ul className="mk-list">
            {levels.map((l) => {
              const record = best(l.id)
              return (
                <li key={l.id}>
                  <a
                    className={`mk-list-item is-stacked${l.id === props.level ? ' is-on' : ''}`}
                    href={href({ level: l.id })}
                  >
                    <span className="mk-option-name">
                      <MedalIcon medal={MEDAL_OF[l.id].medal} won={medals.has(l.id)} size="sm" /> {l.label}
                      {record && (
                        <span className="mk-option-best tabular">
                          {' '}
                          {record.correct}/{record.total}
                        </span>
                      )}
                    </span>
                    <span className="mk-option-note">
                      {describeLevel(l.id, props.mode)}{' '}
                      {medals.has(l.id)
                        ? `${MEDAL_OF[l.id].name} won.`
                        : `Finish for ${MEDAL_OF[l.id].name.toLowerCase()}.`}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
          <p className={`mk-star-line${medals.has('star') ? ' is-won' : ''}`}>
            <MedalIcon medal="star" won={medals.has('star')} />
            Star: finish with no wrong picks.
          </p>
          <WorldNote show={hasWorld} />
        </section>
      </div>
      <p className="mk-setup-go">Start typing to begin</p>
    </div>
  )
}

function SetupPanel(props: Props) {
  const { regions, offered } = useControls(props)
  const parts = [
    regions.length > 1 && props.game.region?.label,
    offered.find((m) => m.id === props.mode)?.label,
    levels.find((l) => l.id === props.level)?.label,
  ].filter(Boolean)
  return (
    <div className="mk">
      <p className="mk-setup-summary">{parts.join(' / ')}</p>
    </div>
  )
}

export function ControlsMockup(props: Props) {
  switch (mockDesign) {
    case 1:
      return <SentenceDesign {...props} />
    case 2:
      return <PickersDesign {...props} />
    case 3:
      return <LadderDesign {...props} />
    case 4:
      return <SummaryDesign {...props} />
    case 5:
      return <SetupPanel {...props} />
    default:
      return null
  }
}
