import { useState } from 'react'
import { SITE_NAME } from '../app/brand'
import { hrefFor } from '../app/router'
import { lastPlayed, lastRegion, MEDALS, recentWins, type Medal } from '../game/records'
import { normalize } from '../game/normalize'
import { goalOf, type GameDefinition } from '../game/types'
import { currentInTour } from '../game/tour'
import { findGame, games, groups, isWhole, regionsOf, unitOf } from '../games'
import { medalsFor } from '../games/medals'
import { MedalIcon } from '../play/MedalIcon'
import { RecordBadge } from '../play/RecordBadge'
import { GenreIcon } from './GenreIcon'
import { genreAccent } from './genres'
import { subShelves } from './shelves'
import './Hub.css'

/** Nouns whose plural isn't just an added s. */
const IRREGULAR: Record<string, string> = { Pokémon: 'Pokémon', tooth: 'teeth' }

const pluralOne = (noun: string) => IRREGULAR[noun] ?? (noun.endsWith('y') ? `${noun.slice(0, -1)}ies` : `${noun}s`)

/** "planet or moon" → "planets or moons". */
const plural = (noun: string) => noun.split(' or ').map(pluralOne).join(' or ')

const MEDAL_KEYS: { medal: Medal; name: string; how: string }[] = [
  { medal: 'easy', name: 'Bronze', how: 'Finish on Easy' },
  { medal: 'normal', name: 'Silver', how: 'Finish on Normal' },
  { medal: 'hard', name: 'Gold', how: 'Finish on Hard' },
  { medal: 'star', name: 'Star', how: 'Finish with no misses' },
]
const MEDAL_NAME = Object.fromEntries(MEDAL_KEYS.map((k) => [k.medal, k.name])) as Record<Medal, string>

interface Row {
  /** The family name, or the game id for a game on its own: what sub-shelves list. */
  key: string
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
    const tour =
      family && game.region?.tour
        ? currentInTour(
            family,
            regions.map((g) => g.id),
          )
        : undefined
    const opens = family ? (regions.find((g) => g.id === (tour ?? lastRegion(family))) ?? world) : game
    const last = lastPlayed(opens.id, goalOf(opens))?.record
    out.push({
      key: family ?? game.id,
      game: opens,
      title: family ?? game.title,
      group: game.group,
      // A family with no whole (one game per country) is sized by how many games it holds.
      size:
        world.board.kind === 'tuning'
          ? `${world.board.count} ${plural(world.noun)} a round`
          : family && !regions.some(isWhole)
            ? `${regions.length} ${plural(unitOf(world))}`
            : `${world.places.length} ${world.board.kind === 'flags' ? plural(world.board.item ?? 'flag') : plural(world.noun)}`,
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
  const current = [...ranks].reverse().find((r) => won >= r.at)
  const next = ranks.find((r) => r.at > won)
  return (
    <div className="road" role="img" aria-label={`${won} of ${total} medals`}>
      <span className="road-fill" style={{ width: at(won) }} />
      {ranks.map((r, i) => (
        <span
          key={r.name}
          className={[
            'road-rank',
            won >= r.at && 'is-reached',
            r === current && 'is-current',
            r === next && 'is-next',
            i === 0 && 'is-first',
            i === ranks.length - 1 && 'is-last',
          ]
            .filter(Boolean)
            .join(' ')}
          style={{ left: at(r.at) }}
        >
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

/** Your most recent medals; nothing at all until you've won one. */
function LatestMedals({ wins }: { wins: ReturnType<typeof recentWins> }) {
  return (
    <aside className="latest">
      <h2 className="latest-title">Latest medals</h2>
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
    </aside>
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
  const wins = recentWins(5)
  const total = list.length * MEDALS.length
  const won = list.reduce((n, r) => n + r.medals.size, 0)
  const ranks = ranksFor(total)
  const rank = [...ranks].reverse().find((r) => won >= r.at)!
  const next = ranks.find((r) => r.at > won)
  const [query, setQuery] = useState('')
  const wanted = normalize(query)
  const shelves = groups
    .map((group) => ({
      group,
      list: list.filter((r) => r.group === group && (!wanted || normalize(`${r.title} ${r.group}`).includes(wanted))),
    }))
    .filter((s) => s.list.length)

  return (
    <div className="hub">
      <header className="hub-top">
        <h1 className="wordmark">{SITE_NAME}</h1>
        {/* The rank itself is named on the road below; the header says what's next. */}
        <p className="hub-rank">
          {next
            ? `${next.at - won} ${next.at - won === 1 ? 'medal' : 'medals'} to ${next.name}`
            : `${rank.name}, the top rank`}
        </p>
      </header>

      <TrophyRoad won={won} total={total} />

      <section className={`hub-intro${wins.length ? '' : ' is-solo'}`}>
        <div className="intro-main">
          <h2 className="intro-title">Train your memory.</h2>
          <p className="intro-sub">Trivia night starts here.</p>
          <RandomGame />
        </div>
        {wins.length > 0 && <LatestMedals wins={wins} />}
      </section>

      <main className="genres" id="games">
        <div className="hub-search">
          <input
            type="search"
            className="hub-search-input"
            placeholder={`Search ${list.length} games`}
            aria-label="Search games"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {shelves.length === 0 && <p className="hub-search-empty">No game matches “{query}”.</p>}
        {shelves.map((shelf) => (
          <GenreRow key={shelf.group} {...shelf} />
        ))}
      </main>
    </div>
  )
}

/** One game's card: its name, size, best run and medals. */
function GameCard({ row }: { row: Row }) {
  return (
    <li>
      <a className="genre-game" href={hrefFor({ name: 'play', gameId: row.game.id })}>
        <span className="genre-name">{row.title}</span>
        <span className="genre-sub">{row.size}</span>
        {row.best && (
          <span className="genre-best">
            <RecordBadge record={row.best.record} region={row.best.region} />
          </span>
        )}
        <MedalBar medals={row.medals} />
      </a>
    </li>
  )
}

/** One genre as a full-width row: its name and medal progress, then its games in a grid, split into sub-shelves where it has them. */
function GenreRow({ group, list }: { group: string; list: Row[] }) {
  const got = list.reduce((n, r) => n + r.medals.size, 0)
  const of = list.length * MEDALS.length
  return (
    <section className="genre" style={genreAccent(group)} aria-labelledby={`genre-${group}`}>
      <header className="genre-head">
        <h2 id={`genre-${group}`} className="genre-title">
          <GenreIcon group={group} />
          <span>{group}</span>
        </h2>
        <p className="genre-meta tabular">
          {list.length} {list.length === 1 ? 'game' : 'games'}, {got} of {of} medals
        </p>
        <div className="genre-bar" role="img" aria-label={`${got} of ${of} medals`}>
          <span style={{ width: `${(got / of) * 100}%` }} />
        </div>
      </header>
      {subShelves(group, list, (r) => r.key).map((shelf) => (
        <div key={shelf.name ?? group} className="shelf">
          {shelf.name && <h3 className="shelf-title">{shelf.name}</h3>}
          <ul className="genre-grid">
            {shelf.rows.map((r) => (
              <GameCard key={r.key} row={r} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
