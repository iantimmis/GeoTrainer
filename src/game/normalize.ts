/**
 * Reduce a typed answer or a place name to a comparison key, so that case,
 * accents, punctuation, spacing, "&"/"and" and "St."/"Saint" never decide
 * whether an answer counts.
 */
export function normalize(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\bst\.?(?=\s)/g, 'saint')
    .replace(/\bmt\.?(?=\s)/g, 'mount')
    .replace(/[^a-z0-9]/g, '')
}
