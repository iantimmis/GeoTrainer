/**
 * Geography has outgrown one shelf, so it's split into smaller ones. Each hub
 * row is keyed by its family name, or its game id when it has no family.
 */
export const SUB_SHELVES: Record<string, { name: string; keys: string[] }[]> = {
  Geography: [
    {
      name: 'Maps',
      keys: [
        'us-states',
        'Countries by name',
        'canada',
        'mexico',
        'australia',
        'uk',
        'caribbean',
        'Bordering countries',
        'Countries by letter',
        'languages',
        'currencies',
      ],
    },
    {
      name: 'Flags and outlines',
      keys: ['Countries by flag', 'Pixelated outlines', 'island-shapes', 'Combined outlines', 'Country from its borders'],
    },
    { name: 'Capitals and cities', keys: ['Capitals', 'us-capitals', 'city-sort'] },
    { name: 'Nature', keys: ['seas', 'mountains', 'islands'] },
  ],
}

/** A genre's rows split into its sub-shelves, with anything unlisted on a last shelf named More. */
export function subShelves<T>(group: string, rows: T[], keyOf: (row: T) => string): { name?: string; rows: T[] }[] {
  const shelves = SUB_SHELVES[group]
  if (!shelves) return [{ rows }]
  const placed = new Set(shelves.flatMap((s) => s.keys))
  const out = shelves.map((s) => ({ name: s.name, rows: rows.filter((r) => s.keys.includes(keyOf(r))) }))
  const rest = rows.filter((r) => !placed.has(keyOf(r)))
  if (rest.length) out.push({ name: 'More', rows: rest })
  return out.filter((s) => s.rows.length)
}
