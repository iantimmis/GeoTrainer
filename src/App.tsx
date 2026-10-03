import { useRoute } from './app/router'
import { findGame } from './games'
import { Hub } from './hub/Hub'
import { GameScreen } from './play/GameScreen'

export default function App() {
  const route = useRoute()
  const game = route.name === 'play' ? findGame(route.gameId) : undefined
  // Keyed so switching games starts a fresh run.
  return game ? <GameScreen key={game.id} game={game} /> : <Hub />
}
