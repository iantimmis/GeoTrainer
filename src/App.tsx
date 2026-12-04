import { useEffect } from 'react'
import { useRoute } from './app/router'
import { modesFor } from './game/modes'
import { lastPlayed } from './game/records'
import { findGame } from './games'
import { Hub } from './hub/Hub'
import { HomeMockup, homeDesign } from './hub/HomeMockups'
import { GameScreen } from './play/GameScreen'

export default function App() {
  const route = useRoute()
  const page = route.name === 'play' ? `play/${route.gameId}` : route.name
  // Each page opens at the top; a hash change alone would keep the last page's scroll.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])
  const game = route.name === 'play' ? findGame(route.gameId) : undefined
  if (!game || route.name !== 'play') return homeDesign ? <HomeMockup /> : <Hub />
  // A bare game link opens in the mode and level last played, or Type on Easy.
  const last = lastPlayed(game.id, game.places.length)
  const wanted = route.mode ?? last?.mode ?? 'type'
  const mode = modesFor(game.board).includes(wanted) ? wanted : 'type'
  const level = route.level ?? last?.level ?? 'easy'
  // Keyed so switching game, mode or level starts a fresh run.
  return <GameScreen key={`${game.id}/${mode}/${level}`} game={game} mode={mode} level={level} />
}
