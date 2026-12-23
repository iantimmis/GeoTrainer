import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useRoute } from './app/router'
import { modesFor } from './game/modes'
import { lastPlayed } from './game/records'
import { goalOf } from './game/types'
import { Hub } from './hub/Hub'

// Game screens load on first use, so the home page doesn't wait for them.
const GameScreen = lazy(() => import('./play/GameScreen').then((m) => ({ default: m.GameScreen })))
const SortScreen = lazy(() => import('./play/SortScreen').then((m) => ({ default: m.SortScreen })))
const PuzzleScreen = lazy(() => import('./play/PuzzleScreen').then((m) => ({ default: m.PuzzleScreen })))
const TuningScreen = lazy(() => import('./play/TuningScreen').then((m) => ({ default: m.TuningScreen })))

/** A game screen, with nothing in its place for the moment it takes to load. */
const loading = (screen: ReactNode) => <Suspense fallback={null}>{screen}</Suspense>

export default function App() {
  const route = useRoute()
  const page = route.name === 'play' ? `play/${route.gameId}` : route.name
  // Each page opens at the top; a hash change alone would keep the last page's scroll.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])
  // The full game definitions (places, drawings, puzzles) load once a game is opened.
  const [games, setGames] = useState<typeof import('./games')>()
  const playing = route.name === 'play'
  useEffect(() => {
    if (playing && !games) void import('./games').then(setGames)
  }, [playing, games])
  if (route.name !== 'play') return <Hub />
  if (!games) return null
  const game = games.findGame(route.gameId)
  if (!game) return <Hub />
  // Sorting, puzzle and ear-training games have screens of their own, with no modes or levels.
  if (game.board.kind === 'sort') return loading(<SortScreen key={game.id} game={game} />)
  if (game.board.kind === 'puzzles') return loading(<PuzzleScreen key={game.id} game={game} />)
  if (game.board.kind === 'tuning') return loading(<TuningScreen key={game.id} game={game} />)
  // A bare game link opens in the mode and level last played, or the game's first mode (usually Type) on Easy.
  const last = lastPlayed(game.id, goalOf(game))
  const offered = modesFor(game.board)
  const wanted = route.mode ?? last?.mode ?? offered[0]
  const mode = offered.includes(wanted) ? wanted : offered[0]
  const level = route.level ?? last?.level ?? 'easy'
  // Keyed so switching game, mode or level starts a fresh run.
  return loading(<GameScreen key={`${game.id}/${mode}/${level}`} game={game} mode={mode} level={level} />)
}
