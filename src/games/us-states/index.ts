import type { GameDefinition } from '../../game/types'
import { loadUsStatesMap } from './map'
import { usStates } from './places'

export const usStatesGame: GameDefinition = {
  id: 'us-states',
  title: 'All 50 states',
  group: 'United States',
  noun: 'state',
  places: usStates,
  board: { kind: 'map', load: loadUsStatesMap },
}
