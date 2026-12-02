/** A zoom and pan of the map: content is drawn at `translate(x, y) scale(k)` in frame units. */
export interface View {
  x: number
  y: number
  k: number
}

export const IDENTITY: View = { x: 0, y: 0, k: 1 }

export const MAX_ZOOM = 12

/** Keep the frame covered: never zoom out past the whole map, never pan it off screen. */
export function clampView({ x, y, k }: View, width: number, height: number): View {
  const kk = Math.min(Math.max(k, 1), MAX_ZOOM)
  return {
    k: kk,
    x: Math.min(0, Math.max(width * (1 - kk), x)),
    y: Math.min(0, Math.max(height * (1 - kk), y)),
  }
}

/** Zoom by `factor` keeping the frame point (px, py) still under the cursor. */
export function zoomAt(view: View, factor: number, px: number, py: number, width: number, height: number): View {
  const k = Math.min(Math.max(view.k * factor, 1), MAX_ZOOM)
  const ratio = k / view.k
  return clampView({ k, x: px - (px - view.x) * ratio, y: py - (py - view.y) * ratio }, width, height)
}

/** Move by (dx, dy) frame units. */
export function panBy(view: View, dx: number, dy: number, width: number, height: number): View {
  return clampView({ ...view, x: view.x + dx, y: view.y + dy }, width, height)
}
