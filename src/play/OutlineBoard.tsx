import { outlineOf } from './outline'

/** One place's shape on its own, filling its box, with nothing around it to give it away. */
export function OutlineShape({ paths, className }: { paths?: string[]; className?: string }) {
  const outline = paths && outlineOf(paths)
  if (!outline) return null
  return (
    <svg
      className={className}
      viewBox={outline.viewBox}
      preserveAspectRatio="xMidYMid meet"
      aria-label="The outline to name"
    >
      <path d={outline.d} />
    </svg>
  )
}
