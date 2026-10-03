import { describe, expect, it } from 'vitest'
import { normalize } from './normalize'

describe('normalize', () => {
  it('ignores case, spacing and punctuation', () => {
    expect(normalize('  New   York ')).toBe('newyork')
    expect(normalize('Guinea-Bissau')).toBe(normalize('guinea bissau'))
  })

  it('strips accents', () => {
    expect(normalize("Côte d'Ivoire")).toBe('cotedivoire')
    expect(normalize('São Tomé and Príncipe')).toBe('saotomeandprincipe')
  })

  it('treats & as and', () => {
    expect(normalize('Trinidad & Tobago')).toBe(normalize('Trinidad and Tobago'))
  })

  it('expands St. and Mt. abbreviations', () => {
    expect(normalize('St. Lucia')).toBe(normalize('Saint Lucia'))
    expect(normalize('St Kitts and Nevis')).toBe('saintkittsandnevis')
  })

  it('drops a leading "the"', () => {
    expect(normalize('The Gambia')).toBe(normalize('Gambia'))
    expect(normalize('Theodore')).toBe('theodore')
  })

  it('reads gender symbols as letters', () => {
    expect(normalize('Nidoran♀')).toBe('nidoranf')
    expect(normalize('Nidoran♂')).toBe(normalize('nidoran m'))
  })

  it('does not expand st inside a word', () => {
    expect(normalize('Estonia')).toBe('estonia')
  })
})
