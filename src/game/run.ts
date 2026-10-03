/**
 * A run is one attempt at a whole set. The clock starts on the first action
 * and the run ends when every place is resolved (found or forfeited), when
 * the player gives up, or when the time limit runs out.
 */
export type RunStatus = 'ready' | 'running' | 'complete' | 'gaveUp' | 'timeUp'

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
  /** Places the run gave away after too many wrong tries, in order. */
  forfeited: string[]
  /** Wrong clicks or drops so far. */
  misses: number
}

export type RunAction =
  | { type: 'start'; now: number }
  | { type: 'found'; id: string; now: number }
  | { type: 'miss'; now: number }
  | { type: 'forfeit'; id: string; now: number }
  | { type: 'giveUp'; now: number }
  | { type: 'timeUp'; now: number }
  | { type: 'reset'; total?: number }

export function initialRun(total: number): RunState {
  return { status: 'ready', total, startedAt: null, endedAt: null, splits: [], forfeited: [], misses: 0 }
}

export function isOver(state: RunState): boolean {
  return state.status === 'complete' || state.status === 'gaveUp' || state.status === 'timeUp'
}

function resolved(state: RunState, id: string): boolean {
  return state.splits.some((s) => s.id === id) || state.forfeited.includes(id)
}

/** Settle a running state: complete once every place is found or forfeited. */
function settle(state: RunState, now: number): RunState {
  const done = state.splits.length + state.forfeited.length === state.total
  return done ? { ...state, status: 'complete', endedAt: now } : state
}

function begin(state: RunState, now: number): RunState {
  return state.status === 'ready' ? { ...state, status: 'running', startedAt: now } : state
}

export function runReducer(state: RunState, action: RunAction): RunState {
  if (action.type === 'reset') return initialRun(action.total ?? state.total)
  if (isOver(state)) return state

  switch (action.type) {
    case 'start':
      return begin(state, action.now)
    case 'found': {
      if (resolved(state, action.id)) return state
      const running = begin(state, action.now)
      const at = action.now - (running.startedAt ?? action.now)
      return settle({ ...running, splits: [...running.splits, { id: action.id, at }] }, action.now)
    }
    case 'miss': {
      const running = begin(state, action.now)
      return { ...running, misses: running.misses + 1 }
    }
    case 'forfeit': {
      if (resolved(state, action.id)) return state
      const running = begin(state, action.now)
      return settle({ ...running, forfeited: [...running.forfeited, action.id] }, action.now)
    }
    case 'giveUp':
      return state.status === 'running' ? { ...state, status: 'gaveUp', endedAt: action.now } : state
    case 'timeUp':
      return state.status === 'running' ? { ...state, status: 'timeUp', endedAt: action.now } : state
  }
}

export function elapsed(state: RunState, now: number): number {
  if (state.startedAt === null) return 0
  return (state.endedAt ?? now) - state.startedAt
}
