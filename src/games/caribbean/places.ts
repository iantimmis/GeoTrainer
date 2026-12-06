import type { Place } from '../../game/types'

/**
 * A Caribbean country or territory, found in world-atlas by its ISO numeric
 * id, or, for islands that world-atlas draws as part of a European country,
 * by that country's id and a box around the islands: [west, south, east, north].
 */
export interface CaribbeanPlace extends Place {
  atlas: string
  within?: [number, number, number, number]
}

export const caribbean: CaribbeanPlace[] = [
  // Countries
  { id: 'cuba', name: 'Cuba', atlas: '192' },
  { id: 'jamaica', name: 'Jamaica', atlas: '388' },
  { id: 'haiti', name: 'Haiti', atlas: '332' },
  { id: 'dominican-republic', name: 'Dominican Republic', atlas: '214' },
  { id: 'bahamas', name: 'Bahamas', aliases: ['The Bahamas'], atlas: '044' },
  { id: 'antigua-and-barbuda', name: 'Antigua and Barbuda', aliases: ['Antigua'], atlas: '028' },
  {
    id: 'saint-kitts-and-nevis',
    name: 'Saint Kitts and Nevis',
    aliases: ['St Kitts and Nevis', 'St Kitts'],
    atlas: '659',
  },
  { id: 'dominica', name: 'Dominica', atlas: '212' },
  { id: 'saint-lucia', name: 'Saint Lucia', aliases: ['St Lucia'], atlas: '662' },
  {
    id: 'saint-vincent-and-the-grenadines',
    name: 'Saint Vincent and the Grenadines',
    aliases: ['St Vincent and the Grenadines', 'St Vincent', 'Saint Vincent'],
    atlas: '670',
  },
  { id: 'barbados', name: 'Barbados', atlas: '052' },
  { id: 'grenada', name: 'Grenada', atlas: '308' },
  { id: 'trinidad-and-tobago', name: 'Trinidad and Tobago', aliases: ['Trinidad'], atlas: '780' },
  // Territories
  { id: 'puerto-rico', name: 'Puerto Rico', hint: 'United States', atlas: '630' },
  {
    id: 'us-virgin-islands',
    name: 'US Virgin Islands',
    aliases: ['United States Virgin Islands', 'American Virgin Islands'],
    hint: 'United States',
    atlas: '850',
  },
  { id: 'british-virgin-islands', name: 'British Virgin Islands', hint: 'United Kingdom', atlas: '092' },
  { id: 'cayman-islands', name: 'Cayman Islands', aliases: ['Caymans'], hint: 'United Kingdom', atlas: '136' },
  {
    id: 'turks-and-caicos-islands',
    name: 'Turks and Caicos Islands',
    aliases: ['Turks and Caicos'],
    hint: 'United Kingdom',
    atlas: '796',
  },
  { id: 'anguilla', name: 'Anguilla', hint: 'United Kingdom', atlas: '660' },
  { id: 'montserrat', name: 'Montserrat', hint: 'United Kingdom', atlas: '500' },
  { id: 'aruba', name: 'Aruba', hint: 'Netherlands', atlas: '533' },
  { id: 'curacao', name: 'Curaçao', hint: 'Netherlands', atlas: '531' },
  { id: 'bonaire', name: 'Bonaire', hint: 'Netherlands', atlas: '528', within: [-68.5, 11.9, -68.1, 12.4] },
  { id: 'sint-maarten', name: 'Sint Maarten', hint: 'Netherlands', atlas: '534' },
  { id: 'saint-martin', name: 'Saint Martin', aliases: ['St Martin'], hint: 'France', atlas: '663' },
  {
    id: 'saint-barthelemy',
    name: 'Saint Barthélemy',
    aliases: ['St Barts', 'St Barths', 'Saint Barts'],
    hint: 'France',
    atlas: '652',
  },
  { id: 'guadeloupe', name: 'Guadeloupe', hint: 'France', atlas: '250', within: [-61.9, 15.8, -61, 16.6] },
  { id: 'martinique', name: 'Martinique', hint: 'France', atlas: '250', within: [-61.3, 14.3, -60.7, 15] },
]
