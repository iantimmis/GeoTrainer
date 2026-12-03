import { hrefFor, type Route } from '../app/router'

export function BackLink({ to = { name: 'hub' }, label = 'All games' }: { to?: Route; label?: string }) {
  return (
    <a className="back-link" href={hrefFor(to)}>
      <svg viewBox="0 0 16 16" aria-hidden="true" width="16" height="16">
        <path
          d="M10 3 5 8l5 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </a>
  )
}
