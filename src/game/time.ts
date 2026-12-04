/** Speedrun-style clock: 7.04, 1:07.04, 1:01:07.04. */
export function formatTime(ms: number): string {
  const totalCs = Math.floor(Math.max(0, ms) / 10)
  const cs = totalCs % 100
  const totalS = Math.floor(totalCs / 100)
  const s = totalS % 60
  const totalM = Math.floor(totalS / 60)
  const m = totalM % 60
  const h = Math.floor(totalM / 60)
  const pad = (n: number) => String(n).padStart(2, '0')
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}.${pad(cs)}`
  if (m > 0) return `${m}:${pad(s)}.${pad(cs)}`
  return `${s}.${pad(cs)}`
}

/** "50/50 in 4:07.32": a record's score, then its time. */
export function formatRecord(record: { correct: number; total: number; ms: number }): string {
  return `${record.correct}/${record.total} in ${formatTime(record.ms)}`
}
