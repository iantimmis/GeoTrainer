import type { CSSProperties } from 'react'

/** A found name lands letter by letter, like a split-flap board settling. */
export function SplitName({ name, hint, animate }: { name: string; hint?: string; animate: boolean }) {
  const label = hint ? `${name}, ${hint}` : name
  return (
    <span className={`split-name${animate ? ' is-landing' : ''}`} aria-label={label}>
      {animate
        ? [...name].map((ch, i) => (
            <span key={i} aria-hidden="true" style={{ '--i': i } as CSSProperties}>
              {ch}
            </span>
          ))
        : name}
      {hint && (
        <span className="split-hint" aria-hidden="true">
          {hint}
        </span>
      )}
    </span>
  )
}
