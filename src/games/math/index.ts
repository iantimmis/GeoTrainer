import type { GameDefinition, Puzzle } from '../../game/types'
import { algebraPuzzles } from './algebra'
import { geometryPuzzles } from './geometry'

const game = (id: string, title: string, puzzles: Puzzle[]): GameDefinition => ({
  id,
  title,
  group: 'Math',
  noun: 'puzzle',
  places: puzzles.map((p) => ({ id: p.id, name: p.prompt })),
  board: { kind: 'puzzles', count: 10, puzzles },
})

export const mathGames: GameDefinition[] = [
  game('geometry', 'Geometry puzzles', geometryPuzzles),
  game('algebra', 'Algebra puzzles', algebraPuzzles),
]
