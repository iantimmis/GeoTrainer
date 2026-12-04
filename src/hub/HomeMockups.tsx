/*
 * Throwaway: ten home screen concepts to choose from, picked with ?home=1 … ?home=10.
 * Not for merging.
 */
import { useState, type ReactNode } from 'react'
import { hrefFor } from '../app/router'
import { levels, modes, modesFor, type Level } from '../game/modes'
import { lastPlayed, lastRegion, medalsOf, type Medal, type RunRecord } from '../game/records'
import { formatRecord } from '../game/time'
import type { GameDefinition } from '../game/types'
import { games, groups, regionsOf } from '../games'
import './HomeMockups.css'

export const homeDesign = Number(new URLSearchParams(window.location.search).get('home')) || 0

const INVARIANT = new Set(['Pokémon'])
const pluralOne = (noun: string) =>
  INVARIANT.has(noun) ? noun : noun.endsWith('y') ? `${noun.slice(0, -1)}ies` : `${noun}s`
const plural = (noun: string) => noun.split(' or ').map(pluralOne).join(' or ')

const MEDAL_LIST: { id: Medal; name: string; how: string }[] = [
  { id: 'easy', name: 'Bronze', how: 'Finish on Easy' },
  { id: 'normal', name: 'Silver', how: 'Finish on Normal' },
  { id: 'hard', name: 'Gold', how: 'Finish on Hard' },
  { id: 'star', name: 'Star', how: 'Finish with no wrong picks' },
]

interface Entry {
  game: GameDefinition
  title: string
  group: string
  count: number
  unit: string
  /** Continents in a family (World not counted), or 0 for a single game. */
  parts: number
  medals: Set<Medal>
  /** Continents covered per level: World covers all of them. */
  covered: Record<Level, number>
  last?: { mode: string; level: Level; record: RunRecord }
}

/** One entry per game, a regional family once. World maxes a family out, and every continent earns World. */
function entries(): Entry[] {
  const seen = new Set<string>()
  const out: Entry[] = []
  for (const game of games) {
    const family = game.region?.family
    if (family && seen.has(family)) continue
    if (family) seen.add(family)
    const regions = family ? regionsOf(game) : [game]
    const world = regions.find((g) => g.region?.label === 'World') ?? game
    const parts = regions.filter((g) => g !== world)
    const own = (g: GameDefinition) => medalsOf(g.id, g.places.length)
    const medals = own(world)
    const covered = { easy: 0, normal: 0, hard: 0 } as Record<Level, number>
    for (const { id } of levels) {
      covered[id] = medals.has(id) ? parts.length : parts.filter((g) => own(g).has(id)).length
      if (parts.length && covered[id] === parts.length) medals.add(id)
    }
    const pick = family ? (regions.find((g) => g.id === lastRegion(family)) ?? world) : game
    out.push({
      game: pick,
      title: family ?? game.title,
      group: game.group,
      count: world.places.length,
      unit: world.board.kind === 'flags' ? 'flags' : plural(world.noun),
      parts: parts.length,
      medals,
      covered,
      last: regions.map((g) => lastPlayed(g.id, g.places.length)).find(Boolean),
    })
  }
  return out
}

const play = (e: Entry, mode?: string, level?: Level) =>
  hrefFor({ name: 'play', gameId: e.game.id, mode: mode as never, level })

/** About how long a full run takes, at a few seconds a name. */
const minutes = (e: Entry) => Math.max(1, Math.round((e.count * 4) / 60))

function MedalIcon({ medal, won, size = 'md' }: { medal: Medal; won: boolean; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <svg className={`hm-medal is-${medal}${won ? ' is-won' : ''} is-${size}`} viewBox="0 0 16 16" aria-hidden="true">
      {medal === 'star' ? (
        <path d="M8 1.2 10 5.6l4.8.5-3.6 3.2 1 4.7L8 11.6 3.8 14l1-4.7L1.2 6.1 6 5.6z" />
      ) : (
        <>
          <circle cx="8" cy="8" r="6.2" />
          <circle className="hm-medal-inner" cx="8" cy="8" r="3.4" />
        </>
      )}
    </svg>
  )
}

/** The four medals in a row, each with a name a screen reader and a hover can read. */
function MedalRow({ e, size = 'sm' }: { e: Entry; size?: 'sm' | 'md' }) {
  return (
    <span className="hm-medals" aria-label={`${e.medals.size} of 4 medals`}>
      {MEDAL_LIST.map((m) => (
        <span key={m.id} title={`${m.name}: ${e.medals.has(m.id) ? 'won' : m.how}`}>
          <MedalIcon medal={m.id} won={e.medals.has(m.id)} size={size} />
        </span>
      ))}
    </span>
  )
}

function Legend() {
  return (
    <ul className="hm-legend">
      {MEDAL_LIST.map((m) => (
        <li key={m.id}>
          <MedalIcon medal={m.id} won />
          <span className="hm-legend-name">{m.name}</span>
          <span className="hm-legend-how">{m.how}</span>
        </li>
      ))}
    </ul>
  )
}

const byGroup = (list: Entry[]) =>
  groups.map((group) => ({ group, list: list.filter((e) => e.group === group) })).filter((g) => g.list.length)

const continueEntry = (list: Entry[]) => list.find((e) => e.last) ?? list[0]

function daily(list: Entry[]) {
  const day = new Date().toISOString().slice(0, 10)
  let h = 0
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const e = list[h % list.length]
  const offered = modesFor(e.game.board)
  return { e, mode: offered[h % offered.length], level: (['easy', 'normal', 'hard'] as Level[])[h % 3] }
}

const modeLabel = (id: string) => modes.find((m) => m.id === id)?.label ?? id
const levelLabel = (id: string) => levels.find((l) => l.id === id)?.label ?? id

function Wordmark({ small = false }: { small?: boolean }) {
  return <h1 className={`hm-wordmark${small ? ' is-small' : ''}`}>MemTrainer</h1>
}

/* 1. Resume first: your last game as the headline, then the whole lineup in three tight columns. */
function Resume({ list }: { list: Entry[] }) {
  const c = continueEntry(list)
  const d = daily(list)
  return (
    <div className="hm hm-resume">
      <Wordmark small />
      <section className="hm-hero">
        <div>
          <h2 className="hm-hero-title">{c.title}</h2>
          <p className="hm-hero-meta">
            {c.last
              ? `${modeLabel(c.last.mode)} on ${levelLabel(c.last.level)}. Best ${formatRecord(c.last.record)}.`
              : 'Not played yet.'}
          </p>
          <p className="hm-hero-medals">
            <MedalRow e={c} size="md" /> {c.medals.size} of 4 medals
          </p>
        </div>
        <a className="hm-go" href={play(c)}>
          Play again
        </a>
      </section>
      <a className="hm-daily-strip" href={play(d.e, d.mode, d.level)}>
        <span>Today’s run</span>
        <strong>
          {d.e.title} / {modeLabel(d.mode)} / {levelLabel(d.level)}
        </strong>
        <span className="hm-arrow">Start</span>
      </a>
      <div className="hm-lineup">
        {byGroup(list).map(({ group, list }) => (
          <section key={group}>
            <h3 className="hm-col-title">{group}</h3>
            {list.map((e) => (
              <a key={e.title} className="hm-line" href={play(e)}>
                <span>{e.title}</span>
                <MedalRow e={e} />
              </a>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}

/* 2. One run a day: the page is a single invitation, the library sits quietly below. */
function Daily({ list }: { list: Entry[] }) {
  const d = daily(list)
  const date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  return (
    <div className="hm hm-daily">
      <Wordmark small />
      <section className="hm-daily-stage">
        <p className="hm-daily-date">{date}</p>
        <h2 className="hm-daily-title">{d.e.title}</h2>
        <p className="hm-daily-rules">
          {modeLabel(d.mode)} on {levelLabel(d.level)}. {d.e.count} {d.e.unit}, about {minutes(d.e)} minutes.
        </p>
        <a className="hm-go is-big" href={play(d.e, d.mode, d.level)}>
          Start today’s run
        </a>
        <p className="hm-streak">
          <strong className="tabular">4</strong> days in a row
        </p>
      </section>
      <section className="hm-daily-rest">
        <h3 className="hm-col-title">Or pick any game</h3>
        <p className="hm-flow">
          {list.map((e) => (
            <a key={e.title} href={play(e)}>
              {e.title}
            </a>
          ))}
        </p>
      </section>
    </div>
  )
}

/* 3. An index: every game A to Z, like the back of an atlas. */
function Index({ list }: { list: Entry[] }) {
  const [group, setGroup] = useState<string>('All')
  const shown = list.filter((e) => group === 'All' || e.group === group).sort((a, b) => a.title.localeCompare(b.title))
  const letters = [...new Set(shown.map((e) => e.title[0].toUpperCase()))]
  return (
    <div className="hm hm-index">
      <header className="hm-index-head">
        <Wordmark />
        <nav className="hm-filter">
          {['All', ...groups].map((g) => (
            <button key={g} className={g === group ? 'is-on' : ''} onClick={() => setGroup(g)}>
              {g}
            </button>
          ))}
        </nav>
      </header>
      <div className="hm-index-cols">
        {letters.map((l) => (
          <section key={l} className="hm-letter">
            <h3>{l}</h3>
            {shown
              .filter((e) => e.title[0].toUpperCase() === l)
              .map((e) => (
                <a key={e.title} className="hm-index-row" href={play(e)}>
                  <span>{e.title}</span>
                  <span className="hm-leader" />
                  <span className="tabular">{e.count}</span>
                </a>
              ))}
          </section>
        ))}
      </div>
    </div>
  )
}

/* 4. The trophy cabinet: every game against every medal, with the rules as column heads. */
function Cabinet({ list }: { list: Entry[] }) {
  const total = list.reduce((n, e) => n + e.medals.size, 0)
  return (
    <div className="hm hm-cabinet">
      <header className="hm-cab-head">
        <Wordmark small />
        <p className="hm-cab-total">
          <strong className="tabular">{total}</strong> of {list.length * 4} medals
        </p>
      </header>
      <table className="hm-table">
        <thead>
          <tr>
            <th />
            {MEDAL_LIST.map((m) => (
              <th key={m.id}>
                <MedalIcon medal={m.id} won />
                <span className="hm-th-name">{m.name}</span>
                <span className="hm-th-how">{m.how}</span>
              </th>
            ))}
          </tr>
        </thead>
        {byGroup(list).map(({ group, list }) => (
          <tbody key={group}>
            <tr className="hm-group-row">
              <th colSpan={5}>{group}</th>
            </tr>
            {list.map((e) => (
              <tr key={e.title}>
                <th>
                  <a href={play(e)}>{e.title}</a>
                </th>
                {MEDAL_LIST.map((m) => (
                  <td key={m.id}>
                    <a href={play(e, undefined, m.id === 'star' ? undefined : (m.id as Level))}>
                      <MedalIcon medal={m.id} won={e.medals.has(m.id)} />
                      {e.parts > 0 && m.id !== 'star' && !e.medals.has(m.id) && e.covered[m.id as Level] > 0 && (
                        <span className="hm-cover tabular">
                          {e.covered[m.id as Level]}/{e.parts}
                        </span>
                      )}
                    </a>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className="hm-note">
        Countries, Capitals and Flags: finishing the World wins the medal for every continent. The small numbers count
        continents done so far.
      </p>
    </div>
  )
}

/* 5. Five genre columns side by side, each with its own progress bar. */
function Columns({ list }: { list: Entry[] }) {
  return (
    <div className="hm hm-columns">
      <header className="hm-row-head">
        <Wordmark small />
        <Legend />
      </header>
      <div className="hm-genres">
        {byGroup(list).map(({ group, list }) => {
          const won = list.reduce((n, e) => n + e.medals.size, 0)
          return (
            <section key={group} className="hm-genre">
              <h2>{group}</h2>
              <div className="hm-bar" title={`${won} of ${list.length * 4} medals`}>
                <span style={{ width: `${(won / (list.length * 4)) * 100}%` }} />
              </div>
              <p className="hm-genre-meta tabular">
                {won} of {list.length * 4} medals
              </p>
              {list.map((e) => (
                <a key={e.title} className="hm-genre-game" href={play(e)}>
                  <span className="hm-genre-name">{e.title}</span>
                  <span className="hm-genre-sub">
                    {e.count} {e.unit}
                  </span>
                  <MedalRow e={e} />
                </a>
              ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}

/* 6. Search first: say what you want to name. */
function Search({ list }: { list: Entry[] }) {
  const [q, setQ] = useState(new URLSearchParams(window.location.search).get('q') ?? '')
  const hits = list.filter((e) => `${e.title} ${e.unit} ${e.group}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="hm hm-search">
      <Wordmark small />
      <label className="hm-search-box">
        <span className="hm-visually-hidden">Search games</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="What do you want to name?" autoFocus />
        <span className="hm-search-count tabular">{hits.length} games</span>
      </label>
      <nav className="hm-chips">
        {groups.map((g) => (
          <button key={g} onClick={() => setQ(g)}>
            {g}
          </button>
        ))}
      </nav>
      <ol className="hm-hits">
        {hits.map((e, i) => (
          <li key={e.title}>
            <a className={`hm-hit${i === 0 ? ' is-first' : ''}`} href={play(e)}>
              <span className="hm-hit-name">{e.title}</span>
              <span className="hm-hit-meta">
                {e.count} {e.unit} / {e.group}
              </span>
              <MedalRow e={e} size="md" />
              <span className="hm-hit-key">{i === 0 ? 'Enter' : ''}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* 7. Your record book: what you have done, and what to try next. */
function RecordBook({ list }: { list: Entry[] }) {
  const played = list.filter((e) => e.last)
  const next = list.filter((e) => e.medals.size === 0).slice(0, 4)
  const total = list.reduce((n, e) => n + e.medals.size, 0)
  return (
    <div className="hm hm-book">
      <Wordmark small />
      <div className="hm-book-grid">
        <section>
          <dl className="hm-stats">
            <div>
              <dt>Games played</dt>
              <dd className="tabular">
                {played.length}
                <small>/{list.length}</small>
              </dd>
            </div>
            <div>
              <dt>Medals</dt>
              <dd className="tabular">
                {total}
                <small>/{list.length * 4}</small>
              </dd>
            </div>
            <div>
              <dt>Places named</dt>
              <dd className="tabular">{played.reduce((n, e) => n + (e.last?.record.correct ?? 0), 0)}</dd>
            </div>
          </dl>
          <h2 className="hm-col-title">Your bests</h2>
          <ul className="hm-bests">
            {played.map((e) => (
              <li key={e.title}>
                <a href={play(e)}>
                  <span className="hm-best-name">{e.title}</span>
                  <span className="hm-best-how">
                    {modeLabel(e.last!.mode)} / {levelLabel(e.last!.level)}
                  </span>
                  <span className="hm-best-score tabular">{formatRecord(e.last!.record)}</span>
                  <MedalRow e={e} />
                </a>
              </li>
            ))}
          </ul>
        </section>
        <aside>
          <h2 className="hm-col-title">Try next</h2>
          {next.map((e) => (
            <a key={e.title} className="hm-next" href={play(e, undefined, 'easy')}>
              <span className="hm-next-name">{e.title}</span>
              <span className="hm-next-why">
                <MedalIcon medal="easy" won={false} size="sm" /> Finish on Easy for your first medal here. About{' '}
                {minutes(e)} min.
              </span>
            </a>
          ))}
          <Legend />
        </aside>
      </div>
    </div>
  )
}

/* 8. A scoreboard of numbers: each game is the size of the set it asks for. */
function Numbers({ list }: { list: Entry[] }) {
  return (
    <div className="hm hm-numbers">
      <header className="hm-row-head">
        <Wordmark small />
        <p className="hm-numbers-lede">How many can you name?</p>
      </header>
      {byGroup(list).map(({ group, list }) => (
        <section key={group}>
          <h2 className="hm-col-title">{group}</h2>
          <div className="hm-board">
            {list.map((e) => (
              <a key={e.title} className="hm-cell" href={play(e)}>
                <span className="hm-num tabular">{e.count}</span>
                <span className="hm-num-unit">{e.title}</span>
                <MedalRow e={e} />
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/* 9. By distance: sprints, middle distance and marathons, so you pick by the time you have. */
function Distance({ list }: { list: Entry[] }) {
  const bands = [
    { name: 'Sprints', note: 'Under 3 minutes', test: (m: number) => m < 3 },
    { name: 'Middle distance', note: '3 to 10 minutes', test: (m: number) => m >= 3 && m < 10 },
    { name: 'Marathons', note: '10 minutes and up', test: (m: number) => m >= 10 },
  ]
  return (
    <div className="hm hm-distance">
      <header className="hm-row-head">
        <Wordmark small />
        <Legend />
      </header>
      <div className="hm-bands">
        {bands.map((b) => (
          <section key={b.name} className="hm-band">
            <h2>{b.name}</h2>
            <p className="hm-band-note">{b.note}</p>
            {list
              .filter((e) => b.test(minutes(e)))
              .sort((a, z) => a.count - z.count)
              .map((e) => (
                <a key={e.title} className="hm-band-row" href={play(e)}>
                  <span className="hm-band-time tabular">{minutes(e)}m</span>
                  <span className="hm-band-name">{e.title}</span>
                  <MedalRow e={e} />
                </a>
              ))}
          </section>
        ))}
      </div>
    </div>
  )
}

/* 10. A game select screen: genre, game, then everything about it in one panel, ready to start. */
function Select({ list }: { list: Entry[] }) {
  const [group, setGroup] = useState<string>(groups[0])
  const inGroup = list.filter((e) => e.group === group)
  const [title, setTitle] = useState('Countries')
  const e = inGroup.find((x) => x.title === title) ?? inGroup[0]
  const [level, setLevel] = useState<Level>('easy')
  const offered = modes.filter((m) => modesFor(e.game.board).includes(m.id))
  const [mode, setMode] = useState(offered[0].id)
  return (
    <div className="hm hm-select">
      <Wordmark small />
      <div className="hm-panes">
        <nav className="hm-pane">
          {groups.map((g) => (
            <button key={g} className={g === group ? 'is-on' : ''} onClick={() => setGroup(g)}>
              {g}
            </button>
          ))}
        </nav>
        <nav className="hm-pane">
          {inGroup.map((x) => (
            <button key={x.title} className={x === e ? 'is-on' : ''} onClick={() => setTitle(x.title)}>
              <span>{x.title}</span>
              <MedalRow e={x} />
            </button>
          ))}
        </nav>
        <section className="hm-detail">
          <h2>{e.title}</h2>
          <p className="hm-detail-meta">
            {e.count} {e.unit}
            {e.parts > 0 ? ` across ${e.parts} continents` : ''}
          </p>
          <h3 className="hm-col-title">Mode</h3>
          <div className="hm-choice-grid">
            {offered.map((m) => (
              <button key={m.id} className={m.id === mode ? 'is-on' : ''} onClick={() => setMode(m.id)}>
                <strong>{m.label}</strong>
                <span>{m.blurb}</span>
              </button>
            ))}
          </div>
          <h3 className="hm-col-title">Difficulty</h3>
          <div className="hm-levels">
            {levels.map((l, i) => (
              <button key={l.id} className={l.id === level ? 'is-on' : ''} onClick={() => setLevel(l.id)}>
                <MedalIcon medal={l.id} won={e.medals.has(l.id)} size="lg" />
                <strong>{l.label}</strong>
                <span>
                  {e.medals.has(l.id)
                    ? `${MEDAL_LIST[i].name} won`
                    : e.parts > 0 && e.covered[l.id] > 0
                      ? `${e.covered[l.id]} of ${e.parts} continents`
                      : `Finish for ${MEDAL_LIST[i].name.toLowerCase()}`}
                </span>
              </button>
            ))}
          </div>
          <p className="hm-star">
            <MedalIcon medal="star" won={e.medals.has('star')} /> Star: finish any difficulty with no wrong picks.
          </p>
          <a className="hm-go is-big" href={play(e, mode, level)}>
            Start
          </a>
        </section>
      </div>
    </div>
  )
}

/* ---------- Mixes of 1 (Resume) and 5 (Genre columns), with progress over time ---------- */

const LEVEL_MEDALS: Level[] = ['easy', 'normal', 'hard']
const MEDAL_NAME: Record<Medal, string> = { easy: 'Bronze', normal: 'Silver', hard: 'Gold', star: 'Star' }

/** The next medal a game offers, and what it takes. */
function nextMedal(e: Entry): { medal: Medal; text: string } | undefined {
  const level = LEVEL_MEDALS.find((l) => !e.medals.has(l))
  if (level) return { medal: level, text: `Finish on ${levelLabel(level)} for ${MEDAL_NAME[level].toLowerCase()}` }
  if (!e.medals.has('star')) return { medal: 'star', text: 'Finish with no wrong picks for the star' }
  return undefined
}

/** A player level from medals: three medals a level. */
function playerLevel(list: Entry[]) {
  const total = list.reduce((n, x) => n + x.medals.size, 0)
  return { total, of: list.length * 4, level: Math.floor(total / 3) + 1, into: total % 3 }
}

/* Sample history for the mockups. The real thing needs each run's date saved. */
const WEEKS = [
  { label: 'Oct 13', medals: 0, runs: 2 },
  { label: 'Oct 20', medals: 0, runs: 5 },
  { label: 'Oct 27', medals: 0, runs: 3 },
  { label: 'Nov 3', medals: 1, runs: 9 },
  { label: 'Nov 10', medals: 0, runs: 6 },
  { label: 'Nov 17', medals: 2, runs: 12 },
  { label: 'Nov 24', medals: 1, runs: 8 },
  { label: 'This week', medals: 1, runs: 4 },
]
const RECENT: { game: string; medal: Medal; when: string }[] = [
  { game: 'All 50 US states', medal: 'hard', when: 'Yesterday' },
  { game: 'All 50 US states', medal: 'star', when: 'Yesterday' },
  { game: 'Flags', medal: 'easy', when: 'Nov 27' },
  { game: 'All 50 US states', medal: 'normal', when: 'Nov 21' },
  { game: 'All 50 US states', medal: 'easy', when: 'Nov 18' },
]
/** Twelve weeks of days played, oldest first: 0 none, 1 a run, 2 a few, 3 a medal day. */
const DAYS = Array.from({ length: 84 }, (_, i) => {
  const v = (i * 7919 + 13) % 11
  if ([30, 44, 58, 75].includes(i)) return 3
  return i > 76 ? [2, 1, 3, 2, 0, 2, 1][i - 77] : v < 5 ? 0 : v < 8 ? 1 : 2
})

/** Four segments, one per medal, lit in the medal's colour. */
function MedalBar({ e }: { e: Entry }) {
  return (
    <span className="hx-mbar" aria-label={`${e.medals.size} of 4 medals`}>
      {MEDAL_LIST.map((m) => (
        <span
          key={m.id}
          className={`is-${m.id}${e.medals.has(m.id) ? ' is-won' : ''}`}
          title={`${m.name}: ${e.medals.has(m.id) ? 'won' : m.how}`}
        />
      ))}
    </span>
  )
}

function WeekChart() {
  const max = Math.max(...WEEKS.map((w) => w.runs))
  return (
    <figure className="hx-weeks">
      <figcaption>
        <strong className="tabular">{WEEKS.reduce((n, w) => n + w.medals, 0)}</strong> medals in 8 weeks
      </figcaption>
      <div className="hx-weeks-bars">
        {WEEKS.map((w) => (
          <div key={w.label} className="hx-week" title={`${w.label}: ${w.runs} runs, ${w.medals} medals`}>
            <span className="hx-week-medals">
              {Array.from({ length: w.medals }, (_, i) => (
                <span key={i} />
              ))}
            </span>
            <span className="hx-week-bar" style={{ height: `${(w.runs / max) * 100}%` }} />
            <span className="hx-week-label">{w.label === 'This week' ? 'Now' : w.label.split(' ')[1]}</span>
          </div>
        ))}
      </div>
    </figure>
  )
}

/** The game you were on, preferring one with a medal still to win. */
const resumeEntry = (list: Entry[]) => list.find((e) => e.last && nextMedal(e)) ?? continueEntry(list)

/** What MemTrainer is, how a run works and what the medals mean, with a way in. */
function ContinueHero({ list, children }: { list: Entry[]; children?: ReactNode }) {
  const names = list.reduce((n, e) => n + e.count, 0)
  const quick = list.find((e) => e.title === 'Planets and moons') ?? list[0]
  return (
    <section className="hx-hero">
      <div className="hx-hero-main">
        <h2 className="hx-hero-title">How many can you name?</h2>
        <p className="hx-intro">
          Countries, flags, bones, elements, presidents, Pokémon. Pick a set, name every one against the clock, and win
          medals as you get better. {list.length} games, {names.toLocaleString('en-US')} names to learn.
        </p>
        <ol className="hx-steps">
          <li>
            <span className="hx-step-n tabular">1</span>
            <strong>Pick a set</strong>
            <span>Type, click, drag or pick names on a map, a wall of flags or a skeleton.</span>
          </li>
          <li>
            <span className="hx-step-n tabular">2</span>
            <strong>Name them all</strong>
            <span>Easy has no clock. Normal and Hard give you seconds a name.</span>
          </li>
          <li>
            <span className="hx-step-n tabular">3</span>
            <strong>Win medals</strong>
            <span className="hx-step-medals">
              <MedalIcon medal="easy" won size="sm" /> Easy <MedalIcon medal="normal" won size="sm" /> Normal{' '}
              <MedalIcon medal="hard" won size="sm" /> Hard <MedalIcon medal="star" won size="sm" /> No mistakes
            </span>
          </li>
        </ol>
        <p className="hx-ctas">
          <a className="hm-go is-big" href="#games">
            Pick a game
          </a>
          <a className="hx-quick" href={play(quick, undefined, 'easy')}>
            Or try a quick one: {quick.title}, about {minutes(quick)} min
          </a>
        </p>
      </div>
      {children}
    </section>
  )
}

function GenreColumns({ list, goal = false }: { list: Entry[]; goal?: boolean }) {
  return (
    <div className="hm-genres hx-genres" id="games">
      {byGroup(list).map(({ group, list }) => {
        const won = list.reduce((n, e) => n + e.medals.size, 0)
        const pct = Math.round((won / (list.length * 4)) * 100)
        return (
          <section key={group} className="hm-genre">
            <h2>{group}</h2>
            <div className="hm-bar">
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="hm-genre-meta tabular">
              {won} of {list.length * 4} medals
            </p>
            {list.map((e) => {
              const next = nextMedal(e)
              return (
                <a key={e.title} className="hm-genre-game" href={play(e)}>
                  <span className="hm-genre-name">{e.title}</span>
                  {goal ? (
                    <span className="hx-next">
                      {next ? (
                        <>
                          <MedalIcon medal={next.medal} won={false} size="sm" /> Next:{' '}
                          {MEDAL_NAME[next.medal].toLowerCase()}
                        </>
                      ) : (
                        'All four medals'
                      )}
                    </span>
                  ) : (
                    <span className="hm-genre-sub">
                      {e.count} {e.unit}
                    </span>
                  )}
                  <MedalBar e={e} />
                </a>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}

/* 11. Season: your level and streak up top, the game you were on with its next medal, a weekly chart, then the genre columns. */
function Season({ list }: { list: Entry[] }) {
  const p = playerLevel(list)
  return (
    <div className="hm hx">
      <header className="hx-top">
        <Wordmark small />
        <div className="hx-player">
          <span className="hx-level">
            Level <strong className="tabular">{p.level}</strong>
          </span>
          <span className="hx-xp" title={`${3 - p.into} more medals to level ${p.level + 1}`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < p.into ? 'is-on' : ''} />
            ))}
          </span>
          <span className="hx-stat">
            <strong className="tabular">{p.total}</strong>/{p.of} medals
          </span>
          <span className="hx-stat is-streak">
            <strong className="tabular">4</strong> day streak
          </span>
        </div>
      </header>
      <ContinueHero list={list}>
        <WeekChart />
      </ContinueHero>
      <GenreColumns list={list} />
    </div>
  )
}

/* 12. Trophy road: a road of ranks you climb with every medal, recent medals beside the game you were on, then the genre columns. */
function TrophyRoad({ list }: { list: Entry[] }) {
  const p = playerLevel(list)
  const ranks = [
    { at: 0, name: 'Rookie' },
    { at: 8, name: 'Regular' },
    { at: 20, name: 'Expert' },
    { at: 40, name: 'Master' },
    { at: p.of, name: 'Legend' },
  ]
  const current = [...ranks].reverse().find((r) => p.total >= r.at)!
  const next = ranks.find((r) => r.at > p.total)
  return (
    <div className="hm hx">
      <header className="hx-top">
        <Wordmark small />
        <p className="hx-rank">
          <strong>{current.name}</strong>
          {next && (
            <span>
              {next.at - p.total} medals to {next.name}
            </span>
          )}
        </p>
      </header>
      <div className="hx-road" aria-label={`${p.total} of ${p.of} medals`}>
        <span className="hx-road-fill" style={{ width: `${(p.total / p.of) * 100}%` }} />
        {ranks.map((r) => (
          <span
            key={r.name}
            className={`hx-milestone${p.total >= r.at ? ' is-reached' : ''}`}
            style={{ left: `${(r.at / p.of) * 100}%` }}
          >
            <span className="hx-milestone-name">{r.name}</span>
            <span className="hx-milestone-at tabular">{r.at}</span>
          </span>
        ))}
        <span className="hx-road-you tabular" style={{ left: `${(p.total / p.of) * 100}%` }}>
          {p.total}
        </span>
      </div>
      <ContinueHero list={list}>
        <aside className="hx-recent">
          <h3 className="hm-col-title">Latest medals</h3>
          <ol>
            {RECENT.map((r, i) => (
              <li key={i}>
                <MedalIcon medal={r.medal} won />
                <span className="hx-recent-what">
                  <strong>{MEDAL_NAME[r.medal]}</strong> {r.game}
                </span>
                <span className="hx-recent-when">{r.when}</span>
              </li>
            ))}
          </ol>
        </aside>
      </ContinueHero>
      <GenreColumns list={list} />
    </div>
  )
}

/* 13. Quest board: stats, the game you were on, the three games nearest their next medal, a calendar of days played, and genre columns that say what each game wants next. */
function QuestBoard({ list }: { list: Entry[] }) {
  const p = playerLevel(list)
  const c = resumeEntry(list)
  const quests = list
    .filter((e) => e !== c && e.last && nextMedal(e))
    .concat(list.filter((e) => e !== c && !e.last))
    .slice(0, 3)
  const named = list.reduce((n, e) => n + (e.last?.record.correct ?? 0), 0)
  return (
    <div className="hm hx">
      <header className="hx-top">
        <Wordmark small />
        <dl className="hx-chips">
          <div>
            <dt>Medals</dt>
            <dd className="tabular">
              {p.total}
              <small>/{p.of}</small>
            </dd>
          </div>
          <div>
            <dt>Streak</dt>
            <dd className="tabular">
              4<small> days</small>
            </dd>
          </div>
          <div>
            <dt>Names learned</dt>
            <dd className="tabular">{named}</dd>
          </div>
        </dl>
      </header>
      <ContinueHero list={list}>
        <aside className="hx-side">
          <h3 className="hm-col-title">Quests</h3>
          {quests.map((e) => {
            const next = nextMedal(e)!
            return (
              <a
                key={e.title}
                className="hx-quest"
                href={play(e, undefined, next.medal === 'star' ? undefined : (next.medal as Level))}
              >
                <MedalIcon medal={next.medal} won={false} size="lg" />
                <span>
                  <strong>{e.title}</strong>
                  {next.text}
                </span>
              </a>
            )
          })}
          <h3 className="hm-col-title hx-cal-title">Last 12 weeks</h3>
          <div className="hx-cal" aria-label="Days played in the last 12 weeks">
            {DAYS.map((d, i) => (
              <span key={i} className={`is-${d}`} />
            ))}
          </div>
          <p className="hx-cal-key">
            <span className="is-1" /> played <span className="is-3" /> won a medal
          </p>
        </aside>
      </ContinueHero>
      <GenreColumns list={list} goal />
    </div>
  )
}

const DESIGNS = [
  Resume,
  Daily,
  Index,
  Cabinet,
  Columns,
  Search,
  RecordBook,
  Numbers,
  Distance,
  Select,
  Season,
  TrophyRoad,
  QuestBoard,
]

export function HomeMockup() {
  const Design = DESIGNS[homeDesign - 1] ?? Resume
  return <Design list={entries()} />
}
