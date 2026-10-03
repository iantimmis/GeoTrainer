/**
 * A run is one attempt at naming a whole set. The clock starts on the first
 * keystroke and stops when the set is complete or the player gives up.
 */
export type RunStatus = 'ready' | 'running' | 'complete' | 'gaveUp'

export interface Split {
  id: string
  /** Milliseconds since the run started. */
  at: number
}

export interface RunState {
  status: RunStatus
  total: number
  startedAt: number | null
  endedAt: number | null
  splits: Split[]
}

export type RunAction =
  | { type: 'start'; now: number }
  | { type: 'found'; id: string; now: number }
  | { type: 'giveUp'; now: number }
  | { type: 'reset'; total?: number }

export function initialRun(total: number): RunState {
  return { status: 'ready', total, startedAt: null, endedAt: null, splits: [] }
}

export function runReducer(state: RunState, action: RunAction): RunState {
  switch (action.type) {
    case 'start':
      if (state.status !== 'ready') return state
      return { ...state, status: 'running', startedAt: action.now }
    case 'found': {
      if (state.status === 'complete' || state.status === 'gaveUp') return state
      if (state.splits.some((s) => s.id === action.id)) return state
      const startedAt = state.startedAt ?? action.now
      const splits = [...state.splits, { id: action.id, at: action.now - startedAt }]
      const complete = splits.length === state.total
      return {
        ...state,
        status: complete ? 'complete' : 'running',
        startedAt,
        endedAt: complete ? action.now : null,
        splits,
      }
    }
    case 'giveUp':
      if (state.status !== 'running') return state
      return { ...state, status: 'gaveUp', endedAt: action.now }
    case 'reset':
      return initialRun(action.total ?? state.total)
  }
}

export function elapsed(state: RunState, now: number): number {
  if (state.startedAt === null) return 0
  return (state.endedAt ?? now) - state.startedAt
}
