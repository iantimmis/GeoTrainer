import { useEffect } from 'react'
import { useRoute } from './app/router'
import { modesFor } from './game/modes'
import { lastPlayed } from './game/records'
import { findGame } from './games'
import { goalOf } from './game/types'
import { Hub } from './hub/Hub'
import { GameScreen } from './play/GameScreen'
import { SortScreen } from './play/SortScreen'
import { PuzzleScreen } from './play/PuzzleScreen'
import { TuningScreen } from './play/TuningScreen'

export default function App() {
  const route = useRoute()
  const page = route.name === 'play' ? `play/${route.gameId}` : route.name
  // Each page opens at the top; a hash change alone would keep the last page's scroll.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])
  const game = route.name === 'play' ? findGame(route.gameId) : undefined
  if (!game || route.name !== 'play') return <Hub />
  // Sorting, puzzle and ear-training games have screens of their own, with no modes or levels.
  if (game.board.kind === 'sort') return <SortScreen key={game.id} game={game} />
  if (game.board.kind === 'puzzles') return <PuzzleScreen key={game.id} game={game} />
  if (game.board.kind === 'tuning') return <TuningScreen key={game.id} game={game} />
  // A bare game link opens in the mode and level last played, or the game's first mode (usually Type) on Easy.
  const last = lastPlayed(game.id, goalOf(game))
  const offered = modesFor(game.board)
  const wanted = route.mode ?? last?.mode ?? offered[0]
  const mode = offered.includes(wanted) ? wanted : offered[0]
  const level = route.level ?? last?.level ?? 'easy'
  // Keyed so switching game, mode or level starts a fresh run.
  return <GameScreen key={`${game.id}/${mode}/${level}`} game={game} mode={mode} level={level} />
}
