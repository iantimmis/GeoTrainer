import type { Place } from '../game/types'
import './RecallBoard.css'

interface Props {
  places: Place[]
  found: ReadonlySet<string>
  latest?: string
  /** Places answered wrong and given away. */
  missed: ReadonlySet<string>
  /** Places never reached when the run ended. */
  skipped?: ReadonlySet<string>
  /** Which group (e.g. continent) a place is counted under. */
  group?: (id: string) => string
}

const byName = (a: Place, b: Place) => a.name.localeCompare(b.name)

/**
 * No map at all: one blank slot per place, grouped (by continent for
 * countries) with a running count. Names fill the slots as they are typed,
 * in alphabetical order so the slots give nothing away, and whatever was
 * missed fills the rest when the run ends, gray where never reached.
 */
export function RecallBoard({ places, found, latest, missed, skipped, group }: Props) {
  const groups = new Map<string, Place[]>()
  for (const p of places) {
    const key = group?.(p.id) || 'All'
    groups.set(key, [...(groups.get(key) ?? []), p])
  }
  const ordered = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))

  return (
    <div className="recall-board" aria-label={`${found.size} of ${places.length} named`}>
      {ordered.map(([name, members]) => {
        const named = members.filter((p) => found.has(p.id)).sort(byName)
        const gone = members.filter((p) => missed.has(p.id) || skipped?.has(p.id)).sort(byName)
        const blanks = members.length - named.length - gone.length
        return (
          <section key={name} className="recall-group" aria-label={name}>
            <h2 className="recall-title">
              {name}
              <span className="recall-count tabular">
                {named.length} / {members.length}
              </span>
            </h2>
            <ul className="recall-slots">
              {named.map((p) => (
                <li key={p.id} className={`recall-slot is-found${p.id === latest ? ' is-latest' : ''}`}>
                  {p.name}
                </li>
              ))}
              {gone.map((p) => (
                <li key={p.id} className={`recall-slot ${missed.has(p.id) ? 'is-missed' : 'is-skipped'}`}>
                  {p.name}
                </li>
              ))}
              {Array.from({ length: blanks }, (_, i) => (
                <li key={`blank-${i}`} className="recall-slot is-blank" aria-hidden="true" />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
