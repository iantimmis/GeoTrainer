import { useRoute } from './app/router'
import { findGame } from './games'
import { Hub } from './hub/Hub'
import { GameScreen } from './play/GameScreen'
import { Setup } from './setup/Setup'

export default function App() {
  const route = useRoute()
  const game = route.name === 'hub' ? undefined : findGame(route.gameId)
  if (!game || route.name === 'hub') return <Hub />
  if (route.name === 'setup') return <Setup key={game.id} game={game} />
  // Keyed so switching game, mode or level starts a fresh run.
  return <GameScreen key={`${game.id}/${route.mode}/${route.level}`} game={game} mode={route.mode} level={route.level} />
}
