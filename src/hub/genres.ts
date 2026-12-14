import type { CSSProperties } from 'react'

/** Each genre's colour, used for its panel tint, icon and medal bar. */
const GENRE_ACCENT: Record<string, string> = {
  Geography: '#4cc3d9',
  History: '#e6a45e',
  Science: '#a08cff',
  Math: '#8fd16a',
  Music: '#ffb35c',
  'Human body': '#ff7d8a',
  'Pop culture': '#f58ae0',
}

/** Sets --genre to the genre's colour, or gold for a genre without one. */
export const genreAccent = (group: string) => ({ '--genre': GENRE_ACCENT[group] ?? 'var(--gold)' }) as CSSProperties
