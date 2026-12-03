import type { GameDefinition } from '../../game/types'
import { loadUsStatesMap } from './map'
import { usStates } from './places'

export const usStatesGame: GameDefinition = {
  id: 'us-states',
  title: 'All 50 US states',
  group: 'Geography',
  noun: 'state',
  places: usStates,
  board: { kind: 'map', load: loadUsStatesMap },
}
