import { formatTime } from '../game/time'
import './RecordBadge.css'

interface Props {
  record: { correct: number; total: number; ms: number }
  /** The region the record was set on, for a family of regional games. */
  region?: string
}

/** A best: its label, the score, the time under a clock mark, and where it was set, each its own piece. */
export function RecordBadge({ record, region }: Props) {
  return (
    <span
      className="record-badge"
      aria-label={`Best ${record.correct} of ${record.total} in ${formatTime(record.ms)}${region ? ` on ${region}` : ''}`}
    >
      <span className="record-label" aria-hidden="true">
        Best
      </span>
      <span className="record-score tabular" aria-hidden="true">
        {record.correct}/{record.total}
      </span>
      <span className="record-time tabular" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="11" height="11">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 4.5V8l2.4 1.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {formatTime(record.ms)}
      </span>
      {region && (
        <span className="record-region" aria-hidden="true">
          {region}
        </span>
      )}
    </span>
  )
}
