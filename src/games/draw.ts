/** Small path builders for the hand-drawn diagram games (organs, brain, teeth, cell, clouds). */

export type Pt = [number, number]

export const r1 = (n: number) => Math.round(n * 10) / 10
const fmt = ([x, y]: Pt) => `${r1(x)},${r1(y)}`

export const polygon = (pts: Pt[]) => `M${pts.map(fmt).join(' L')} Z`

/** An ellipse, optionally turned by `deg` degrees. */
export function ellipse([cx, cy]: Pt, rx: number, ry: number, deg = 0): string {
  const t = (deg * Math.PI) / 180
  const [dx, dy] = [Math.cos(t) * rx, Math.sin(t) * rx]
  return `M${fmt([cx - dx, cy - dy])} A${rx},${ry} ${deg} 1,0 ${fmt([cx + dx, cy + dy])} A${rx},${ry} ${deg} 1,0 ${fmt([cx - dx, cy - dy])} Z`
}

/** A smooth closed outline through the points (a Catmull-Rom curve). */
export function blob(pts: Pt[], tension = 1): string {
  const n = pts.length
  const at = (i: number) => pts[(i + n) % n]
  let d = `M${fmt(pts[0])}`
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const k = tension / 6
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k]
    d += ` C${fmt(c1)} ${fmt(c2)} ${fmt(p2)}`
  }
  return `${d} Z`
}

/** A band of width `w` along a polyline, rounded at both ends. */
export function band(pts: Pt[], w: number): string {
  const h = w / 2
  const normal = (i: number): Pt => {
    const [ax, ay] = pts[Math.max(0, i - 1)]
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)]
    const len = Math.hypot(bx - ax, by - ay) || 1
    return [-(by - ay) / len, (bx - ax) / len]
  }
  const left = pts.map(([x, y], i) => [x + normal(i)[0] * h, y + normal(i)[1] * h] as Pt)
  const right = pts.map(([x, y], i) => [x - normal(i)[0] * h, y - normal(i)[1] * h] as Pt).reverse()
  return `M${left.map(fmt).join(' L')} A${h},${h} 0 0,1 ${fmt(right[0])} L${right.map(fmt).join(' L')} A${h},${h} 0 0,1 ${fmt(left[0])} Z`
}

/** Mirror points across a vertical line at x = `mid`. */
export const mirrorX = (pts: Pt[], mid: number): Pt[] => pts.map(([x, y]) => [2 * mid - x, y])
