import { SITE_NAME } from '../app/brand'
import { hrefFor } from '../app/router'
import { lastPlayed, lastRegion, MEDALS, recentWins, type Medal } from '../game/records'
import { formatRecord } from '../game/time'
import type { GameDefinition } from '../game/types'
import { findGame, games, groups, regionsOf } from '../games'
import { medalsFor } from '../games/medals'
import { MedalIcon } from '../play/MedalIcon'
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
  count: number
  medals: Set<Medal>
  best?: string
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
      count: world.places.length,
      size: `${world.places.length} ${world.board.kind === 'flags' ? 'flags' : plural(world.noun)}`,
      medals: medalsFor(world),
      best: last && `${formatRecord(last)}${family && opens.region ? ` on ${opens.region.label}` : ''}`,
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
    { at: total, name: 'Legend' },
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

/** Design preview only: ?hero=1 or 4, with r for a Random game button. */
function heroVariant() {
  const v = new URLSearchParams(window.location.search).get('hero') ?? ''
  return { style: v.startsWith('4') ? 'minimal' : v.startsWith('1') ? 'punchy' : '', random: v.endsWith('r') }
}

function RandomGame() {
  const go = () => {
    const game = games[Math.floor(Math.random() * games.length)]
    window.location.assign(hrefFor({ name: 'play', gameId: game.id }))
  }
  return (
    <button type="button" className="intro-go is-random" onClick={go}>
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
  const names = list.reduce((n, r) => n + r.count, 0)
  const shelves = groups
    .map((group) => ({ group, list: list.filter((r) => r.group === group) }))
    .filter((s) => s.list.length)

  const hero = heroVariant()
  return (
    <div className="hub">
      <header className="hub-top">
        {hero.style === 'minimal' ? <span /> : <h1 className="wordmark">{SITE_NAME}</h1>}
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

      {hero.style ? (
        <section className={`hub-intro is-${hero.style}`}>
          <div className="intro-main">
            {hero.style === 'minimal' ? (
              <h1 className="intro-name">{SITE_NAME}</h1>
            ) : (
              <>
                <h2 className="intro-title">Train your memory.</h2>
                <p className="intro-sub">Map it, name it, master it.</p>
              </>
            )}
            {hero.random && <RandomGame />}
          </div>
          <LatestMedals />
        </section>
      ) : (
        <section className="hub-intro">
          <div className="intro-main">
            <h2 className="intro-title">How many can you name?</h2>
            <p className="intro-lede">
              Countries, flags, bones, elements, presidents, Pokémon. Pick a set, name every one against the clock, and
              win medals as you get better. {list.length} games, {names.toLocaleString('en-US')} names to learn.
            </p>
            <ol className="intro-steps">
              <li>
                <span className="step-n tabular">1</span>
                <strong>Pick a set</strong>
                <span>Type, click, drag or pick names on a map, a wall of flags or a skeleton.</span>
              </li>
              <li>
                <span className="step-n tabular">2</span>
                <strong>Name them all</strong>
                <span>Easy has no clock. Normal and Hard give you seconds a name.</span>
              </li>
              <li>
                <span className="step-n tabular">3</span>
                <strong>Win medals</strong>
                <span className="step-medals">
                  {MEDAL_KEYS.map(({ medal, how }) => (
                    <span key={medal}>
                      <MedalIcon medal={medal} won size="sm" />
                      {how.replace('Finish on ', '').replace('Finish with no wrong picks', 'No mistakes')}
                    </span>
                  ))}
                </span>
              </li>
            </ol>
            <button
              type="button"
              className="intro-go"
              onClick={() => document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Pick a game
            </button>
          </div>
          <LatestMedals />
        </section>
      )}

      <main className="genres" id="games">
        {shelves.map(({ group, list }) => {
          const got = list.reduce((n, r) => n + r.medals.size, 0)
          const of = list.length * MEDALS.length
          return (
            <section key={group} className="genre" aria-labelledby={`genre-${group}`}>
              <h2 id={`genre-${group}`} className="genre-title">
                {group}
              </h2>
              <div className="genre-bar" role="img" aria-label={`${got} of ${of} medals`}>
                <span style={{ width: `${(got / of) * 100}%` }} />
              </div>
              <p className="genre-meta tabular">
                {got} of {of} medals
              </p>
              <ul className="genre-list">
                {list.map((r) => (
                  <li key={r.title}>
                    <a className="genre-game" href={hrefFor({ name: 'play', gameId: r.game.id })}>
                      <span className="genre-name">{r.title}</span>
                      <span className="genre-sub">{r.size}</span>
                      {r.best && <span className="genre-best tabular">Best {r.best}</span>}
                      <MedalBar medals={r.medals} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </main>
    </div>
  )
}
