const files = import.meta.glob('../../../node_modules/flag-icons/flags/4x3/*.svg', {
  query: '?no-inline',
  import: 'default',
  eager: true,
}) as Record<string, string>

const byAlpha2 = new Map(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.svg'.length), url]),
)

/** URL of a country's 4:3 flag from flag-icons, by ISO alpha-2 code. */
export function flagUrl(alpha2: string): string {
  return byAlpha2.get(alpha2.toLowerCase()) ?? ''
}
