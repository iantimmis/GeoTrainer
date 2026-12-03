import { expect, it } from 'vitest'
import { outlineOf } from './outline'

it('frames the main landmass and drops far-off pieces', () => {
  const mainland = 'M100,100L200,100L200,200L100,200Z'
  const nearIsland = 'M210,150L215,150L215,155Z'
  const farTerritory = 'M900,900L905,900L905,905Z'
  const outline = outlineOf([mainland + nearIsland + farTerritory])!
  expect(outline.d).toContain('M210')
  expect(outline.d).not.toContain('M900')
  const [x, y, w, h] = outline.viewBox.split(' ').map(Number)
  expect(x).toBeLessThan(100)
  expect(y).toBeLessThan(100)
  expect(x + w).toBeGreaterThan(215)
  expect(y + h).toBeGreaterThan(200)
})
