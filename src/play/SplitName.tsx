import type { CSSProperties } from 'react'

/** A found name lands letter by letter, like a split-flap board settling. */
export function SplitName({ name, animate }: { name: string; animate: boolean }) {
  if (!animate) return <span className="split-name">{name}</span>
  return (
    <span className="split-name is-landing" aria-label={name}>
      {[...name].map((ch, i) => (
        <span key={i} aria-hidden="true" style={{ '--i': i } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  )
}
