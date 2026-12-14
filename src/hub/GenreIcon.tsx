/** A small line icon for each genre. */
export function GenreIcon({ group }: { group: string }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <svg className="genre-icon" viewBox="0 0 24 24" aria-hidden="true">
      {group === 'Geography' && (
        <>
          <circle cx="12" cy="12" r="9" {...common} />
          <ellipse cx="12" cy="12" rx="4" ry="9" {...common} />
          <path d="M3.5 9h17M3.5 15h17" {...common} />
        </>
      )}
      {group === 'History' && <path d="M4 20h16M5 9h14M12 3l8 4H4zM7 9v9M12 9v9M17 9v9" {...common} />}
      {group === 'Science' && (
        <>
          <ellipse cx="12" cy="12" rx="10" ry="4" {...common} />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" {...common} />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)" {...common} />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </>
      )}
      {group === 'Math' && <path d="M4 20V6l14 14zM8 16v-3l3 3zM15 4v6M12 7h6" {...common} />}
      {group === 'Music' && (
        <>
          <path d="M9 18V5l10-2v13" {...common} />
          <circle cx="6.5" cy="18" r="2.5" {...common} />
          <circle cx="16.5" cy="16" r="2.5" {...common} />
        </>
      )}
      {group === 'Human body' && (
        <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" {...common} />
      )}
      {group === 'Pop culture' && (
        <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" {...common} />
      )}
    </svg>
  )
}
