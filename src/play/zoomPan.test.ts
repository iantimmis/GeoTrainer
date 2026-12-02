import { expect, it } from 'vitest'
import { IDENTITY, MAX_ZOOM, panBy, zoomAt } from './zoomPan'

it('zooms about the cursor and keeps that point still', () => {
  const view = zoomAt(IDENTITY, 2, 300, 200, 1000, 500)
  expect(view).toEqual({ k: 2, x: -300, y: -200 })
  // The frame point under the cursor maps back to the same content point.
  expect((300 - view.x) / view.k).toBe(300)
})

it('never zooms out past the whole map or in past the limit', () => {
  expect(zoomAt(IDENTITY, 0.5, 100, 100, 1000, 500)).toEqual(IDENTITY)
  expect(zoomAt(IDENTITY, 1000, 0, 0, 1000, 500).k).toBe(MAX_ZOOM)
})

it('keeps the map covering the frame while panning', () => {
  expect(panBy(IDENTITY, 50, 50, 1000, 500)).toEqual(IDENTITY)
  const zoomed = { k: 2, x: -500, y: -250 }
  expect(panBy(zoomed, -2000, 2000, 1000, 500)).toEqual({ k: 2, x: -1000, y: 0 })
})
