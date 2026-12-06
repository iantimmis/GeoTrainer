import { SITE_NAME } from '../app/brand'
import { fakeFamilies } from './fakeCatalogue'
import { useState, type CSSProperties } from 'react'
import { hrefFor } from '../app/router'
import { lastPlayed, lastRegion, MEDALS, recentWins, type Medal } from '../game/records'
import type { GameDefinition } from '../game/types'
import { findGame, games, groups, regionsOf } from '../games'
import { medalsFor } from '../games/medals'
import { MedalIcon } from '../play/MedalIcon'
import { RecordBadge } from '../play/RecordBadge'
import './Hub.css'

/** Nouns that are their own plural. */
const INVARIANT = new Set(['Pokémon'])

const pluralOne = (noun: string) =>
  INVARIANT.has(noun) ? noun : noun.endsWith('y') ? `${noun.slice(0, -1)}ies` : `${noun}s`

/** "planet or moon" → "planets or moons". */
const plural = (noun: string) => noun.split(' or ').map(pluralOne).join(' or ')

const MEDAL_KEYS: { medal: Medal; name: string; how: string }[] = [
  { medal: 'easy', name: 'Bronze', how: 'Finish on Easy' },
  { medal: 'normal', name: 'Silver', how: 'Finish on Normal' },
  { medal: 'hard', name: 'Gold', how: 'Finish on Hard' },
  { medal: 'star', name: 'Star', how: 'Finish with no wrong picks' },
]
const MEDAL_NAME = Object.fromEntries(MEDAL_KEYS.map((k) => [k.medal, k.name])) as Record<Medal, string>

interface Row {
  /** The game the row opens: a family opens the region last played, or the World. */
  game: GameDefinition
  title: string
  group: string
  size: string
  medals: Set<Medal>
  best?: { record: { correct: number; total: number; ms: number }; region?: string }
}

/** One row per game, except a family of regional games (Countries of Africa, of Europe…) shows once. */
function rows(): Row[] {
  const seen = new Set<string>()
  const out: Row[] = []
  for (const game of games) {
    const family = game.region?.family
    if (family && seen.has(family)) continue
    if (family) seen.add(family)
    const regions = regionsOf(game)
    const world = regions[0]
    const opens = family ? (regions.find((g) => g.id === lastRegion(family)) ?? world) : game
    const last = lastPlayed(opens.id, opens.places.length)?.record
    out.push({
      game: opens,
      title: family ?? game.title,
      group: game.group,
      size: `${world.places.length} ${world.board.kind === 'flags' ? 'flags' : plural(world.noun)}`,
      medals: medalsFor(world),
      best: last && { record: last, region: family ? opens.region?.label : undefined },
    })
  }
  return out
}

/** Ranks along the trophy road, spaced over every medal there is to win. */
function ranksFor(total: number) {
  return [
    { at: 0, name: 'Rookie' },
    { at: Math.round(total / 8), name: 'Regular' },
    { at: Math.round(total * 0.3), name: 'Expert' },
    { at: Math.round(total * 0.6), name: 'Master' },
    { at: total, name: 'Grandmaster' },
  ]
}

/** "Today", "Yesterday", or a short date. */
function when(at: number, now = new Date()) {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((day(now) - day(new Date(at))) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** Four segments, one per medal, lit in the medal's colour. */
function MedalBar({ medals }: { medals: ReadonlySet<Medal> }) {
  return (
    <span className="medal-bar" role="img" aria-label={`${medals.size} of 4 medals`}>
      {MEDAL_KEYS.map(({ medal, name, how }) => (
        <span
          key={medal}
          className={`is-${medal}${medals.has(medal) ? ' is-won' : ''}`}
          title={`${name}: ${medals.has(medal) ? 'won' : how}`}
        />
      ))}
    </span>
  )
}

function TrophyRoad({ won, total }: { won: number; total: number }) {
  const ranks = ranksFor(total)
  const at = (n: number) => `${(n / total) * 100}%`
  return (
    <div className="road" role="img" aria-label={`${won} of ${total} medals`}>
      <span className="road-fill" style={{ width: at(won) }} />
      {ranks.map((r) => (
        <span key={r.name} className={`road-rank${won >= r.at ? ' is-reached' : ''}`} style={{ left: at(r.at) }}>
          <span className="road-rank-name">{r.name}</span>
          <span className="road-rank-at tabular">{r.at}</span>
        </span>
      ))}
      <span className="road-you tabular" style={{ left: at(won) }}>
        {won}
      </span>
    </div>
  )
}

function LatestMedals() {
  const wins = recentWins(5)
  return (
    <aside className="latest">
      <h2 className="latest-title">Latest medals</h2>
      {wins.length === 0 ? (
        <p className="latest-empty">Medals you win show up here. Finish any game on Easy for your first bronze.</p>
      ) : (
        <ol className="latest-list">
          {wins.map((w, i) => (
            <li key={i}>
              <MedalIcon medal={w.medal} won />
              <span className="latest-what">
                <strong>{MEDAL_NAME[w.medal]}</strong> {findGame(w.gameId)?.title ?? w.gameId}
              </span>
              <span className="latest-when">{when(w.at)}</span>
            </li>
          ))}
        </ol>
      )}
    </aside>
  )
}

/** Design preview only: ?genres=1 to 5 picks how the genres are set apart. */
const genreDesign = () => Number(new URLSearchParams(window.location.search).get('genres') ?? 0)

const GENRE_ACCENT: Record<string, string> = {
  Geography: '#4cc3d9',
  History: '#e6a45e',
  Science: '#a08cff',
  'Human body': '#ff7d8a',
  'Pop culture': '#f58ae0',
}

function GenreIcon({ group }: { group: string }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <svg className="genre-icon" viewBox="0 0 24 24" aria-hidden="true">
      {group === 'Geography' && (
        <>
          <circle cx="12" cy="12" r="9" {...common} />
          <ellipse cx="12" cy="12" rx="4" ry="9" {...common} />
          <path d="M3.5 9h17M3.5 15h17" {...common} />
        </>
      )}
      {group === 'History' && <path d="M4 20h16M5 9h14M12 3l8 4H4zM7 9v9M12 9v9M17 9v9" {...common} />}
      {group === 'Science' && (
        <>
          <ellipse cx="12" cy="12" rx="10" ry="4" {...common} />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" {...common} />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)" {...common} />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </>
      )}
      {group === 'Human body' && (
        <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" {...common} />
      )}
      {group === 'Pop culture' && (
        <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" {...common} />
      )}
    </svg>
  )
}

/** Drops you straight into any game. */
function RandomGame() {
  const go = () => {
    const game = games[Math.floor(Math.random() * games.length)]
    window.location.assign(hrefFor({ name: 'play', gameId: game.id }))
  }
  return (
    <button type="button" className="intro-go" onClick={go}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="8.5" cy="8.5" r="1.6" fill="currentColor" />
        <circle cx="15.5" cy="15.5" r="1.6" fill="currentColor" />
        <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      </svg>
      Random game
    </button>
  )
}

/** The home page: an intro, your rank on the trophy road, your latest medals, and every game by genre. */
export function Hub() {
  const list = rows()
  const total = list.length * MEDALS.length
  const won = list.reduce((n, r) => n + r.medals.size, 0)
  const ranks = ranksFor(total)
  const rank = [...ranks].reverse().find((r) => won >= r.at)!
  const next = ranks.find((r) => r.at > won)
  const shelves = groups
    .map((group) => ({ group, list: list.filter((r) => r.group === group) }))
    .filter((s) => s.list.length)

  return (
    <div className="hub">
      <header className="hub-top">
        <h1 className="wordmark">{SITE_NAME}</h1>
        <p className="hub-rank">
          <strong>{rank.name}</strong>
          {next && (
            <span>
              {next.at - won} {next.at - won === 1 ? 'medal' : 'medals'} to {next.name}
            </span>
          )}
        </p>
      </header>

      <TrophyRoad won={won} total={total} />

      <section className="hub-intro">
        <div className="intro-main">
          <h2 className="intro-title">Train your memory.</h2>
          <p className="intro-sub">Trivia night starts here.</p>
          <RandomGame />
        </div>
        <LatestMedals />
      </section>

      <GenreShelves shelves={shelves} />
    </div>
  )
}

type Shelf = { group: string; list: Row[] }

function GameRow({ r }: { r: Row }) {
  return (
    <a className="genre-game" href={hrefFor({ name: 'play', gameId: r.game.id })}>
      <span className="genre-name">{r.title}</span>
      <span className="genre-sub">{r.size}</span>
      {r.best && (
        <span className="genre-best">
          <RecordBadge record={r.best.record} region={r.best.region} />
        </span>
      )}
      <MedalBar medals={r.medals} />
    </a>
  )
}

function ShelfHead({ group, list, icon = false }: Shelf & { icon?: boolean }) {
  const got = list.reduce((n, r) => n + r.medals.size, 0)
  const of = list.length * MEDALS.length
  return (
    <header className="genre-head">
      <h2 id={`genre-${group}`} className="genre-title">
        {icon && <GenreIcon group={group} />}
        <span>{group}</span>
      </h2>
      <div className="genre-bar" role="img" aria-label={`${got} of ${of} medals`}>
        <span style={{ width: `${(got / of) * 100}%` }} />
      </div>
      <p className="genre-meta tabular">
        {list.length} {list.length === 1 ? 'game' : 'games'}, {got} of {of} medals
      </p>
    </header>
  )
}

/** Design preview only: each invented category as a genre, coloured by its family. */
const FAKE_ACCENT: Record<string, string> = Object.fromEntries(
  fakeFamilies.flatMap((f) => f.categories.map((c) => [c.name, f.accent])),
)

function fakeShelves(): Shelf[] {
  return fakeFamilies.flatMap((f) =>
    f.categories.map((c) => ({
      group: c.name,
      list: c.games.map(([title, n]) => ({
        game: games[0],
        title,
        group: c.name,
        size: `${n} names`,
        medals: fakeMedals(title),
      })),
    })),
  )
}

const accent = (group: string) =>
  ({ '--genre': GENRE_ACCENT[group] ?? FAKE_ACCENT[group] ?? 'var(--gold)' }) as CSSProperties

/** Every game by genre; the design preview flag picks how the genres are set apart. */
function GenreShelves({ shelves: real }: { shelves: Shelf[] }) {
  const flag = genreDesign()
  // ?genres=10 and 11: designs 1 and 2 with the invented ~200-game catalogue.
  // ?genres=10 to 13: designs 1 and 2 with the invented catalogue; 12 and 13 stack genres in columns.
  const fake = flag >= 10 && flag <= 13
  const design = fake ? ((flag - 10) % 2) + 1 : flag
  const masonry = flag === 12 || flag === 13
  const shelves = fake ? fakeShelves() : real
  const [tab, setTab] = useState(shelves[0]?.group)

  if (design >= 6 && design <= 9) return <BentoPreview look={design % 2 === 0 ? 1 : 2} stack={design >= 8} />

  if (design === 4) {
    const open = shelves.find((s) => s.group === tab) ?? shelves[0]
    return (
      <main className="genres is-d4" id="games">
        <div className="genre-tabs" role="tablist">
          {shelves.map(({ group, list }) => (
            <button
              key={group}
              type="button"
              role="tab"
              aria-selected={group === open.group}
              className={`genre-tab${group === open.group ? ' is-on' : ''}`}
              style={accent(group)}
              onClick={() => setTab(group)}
            >
              <GenreIcon group={group} />
              <span>{group}</span>
              <span className="genre-tab-count tabular">{list.length}</span>
            </button>
          ))}
        </div>
        <section className="genre" style={accent(open.group)} aria-labelledby={`genre-${open.group}`}>
          <ShelfHead {...open} />
          <ul className="genre-list">
            {open.list.map((r) => (
              <li key={r.title}>
                <GameRow r={r} />
              </li>
            ))}
          </ul>
        </section>
      </main>
    )
  }

  const shelf = (s: Shelf) => (
    <section key={s.group} className="genre" style={accent(s.group)} aria-labelledby={`genre-${s.group}`}>
      <ShelfHead {...s} icon={design === 2 || design === 3 || design === 5} />
      <ul className="genre-list">
        {s.list.map((r) => (
          <li key={r.title}>
            <GameRow r={r} />
          </li>
        ))}
      </ul>
    </section>
  )

  if (masonry) {
    // Each genre drops into the shortest column so far, so every one starts right under the last.
    const columns: Shelf[][] = [[], [], [], [], []]
    const heights = [0, 0, 0, 0, 0]
    for (const s of shelves) {
      const i = heights.indexOf(Math.min(...heights))
      columns[i].push(s)
      heights[i] += 2 + s.list.length
    }
    return (
      <main className={`genres is-masonry is-d${design}`} id="games">
        {columns.map((col, i) => (
          <div key={i} className="genre-column">
            {col.map(shelf)}
          </div>
        ))}
      </main>
    )
  }

  return (
    <main className={`genres${design ? ` is-d${design}` : ''}`} id="games">
      {shelves.map((shelf) => (
        <section
          key={shelf.group}
          className="genre"
          style={accent(shelf.group)}
          aria-labelledby={`genre-${shelf.group}`}
        >
          <ShelfHead {...shelf} icon={design === 2 || design === 3 || design === 5} />
          <ul className="genre-list">
            {shelf.list.map((r) => (
              <li key={r.title}>
                <GameRow r={r} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}

/** Design preview only: a made-up medal set for an invented game, the same on every load. */
function fakeMedals(name: string): Set<Medal> {
  const h = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
  const won = (h >> 3) % 5
  return new Set<Medal>((['easy', 'normal', 'hard', 'star'] as Medal[]).slice(0, won === 4 && h % 3 ? 3 : won))
}

/** How many columns of games a category's tile holds, by how many games it has. */
const tileColumns = (n: number) => (n >= 9 ? 3 : n >= 5 ? 2 : 1)

/** Design preview only: ~200 invented games in ~40 categories, as bento tiles grouped by family. */
function BentoPreview({ look, stack = false }: { look: 1 | 2; stack?: boolean }) {
  return (
    <main className={`bento is-b${look}${stack ? ' is-stack' : ''}`} id="games">
      {fakeFamilies.map((family) => {
        const all = family.categories.flatMap((c) => c.games)
        const got = all.reduce((n, [name]) => n + fakeMedals(name).size, 0)
        return (
          <section key={family.name} className="bento-family" style={{ '--genre': family.accent } as CSSProperties}>
            <header className="bento-family-head">
              <h2 className="bento-family-title">{family.name}</h2>
              <p className="bento-family-meta tabular">
                {family.categories.length} categories, {all.length} games, {got} of {all.length * 4} medals
              </p>
            </header>
            <div className="bento-grid">
              {family.categories.map((cat) => {
                const cols = stack ? 4 : tileColumns(cat.games.length)
                const rows = Math.ceil(cat.games.length / cols)
                const catGot = cat.games.reduce((n, [name]) => n + fakeMedals(name).size, 0)
                const of = cat.games.length * 4
                return (
                  <section
                    key={cat.name}
                    className="bento-tile"
                    style={
                      stack ? undefined : ({ gridColumn: `span ${cols}`, gridRow: `span ${rows + 2}` } as CSSProperties)
                    }
                  >
                    <header className="bento-tile-head">
                      <h3 className="bento-tile-title">{cat.name}</h3>
                      <p className="bento-tile-meta tabular">
                        {cat.games.length} games, {catGot} of {of} medals
                      </p>
                      <div className="genre-bar" role="img" aria-label={`${catGot} of ${of} medals`}>
                        <span style={{ width: `${(catGot / of) * 100}%` }} />
                      </div>
                    </header>
                    <ul className="bento-list" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
                      {cat.games.map(([name, n]) => (
                        <li key={name}>
                          <a className="bento-game" href="#games">
                            <span className="bento-game-name">{name}</span>
                            <span className="bento-game-size tabular">{n}</span>
                            <MedalBar medals={fakeMedals(name)} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          </section>
        )
      })}
    </main>
  )
}
