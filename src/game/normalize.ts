/**
 * Reduce a typed answer or a place name to a comparison key, so that case,
 * accents, punctuation, spacing, a leading "the", "&"/"and" and "St."/"Saint"
 * never decide whether an answer counts. ♀ and ♂ read as "f" and "m".
 */
export function normalize(input: string): string {
  return input
    .replace(/♀/g, ' f')
    .replace(/♂/g, ' m')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/^the\s+/, '')
    .replace(/&/g, ' and ')
    .replace(/\bst\.?(?=\s)/g, 'saint')
    .replace(/\bmt\.?(?=\s)/g, 'mount')
    .replace(/[^a-z0-9]/g, '')
}
