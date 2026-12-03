/** One closed piece of a path ("M…Z"), with its bounding box and rough size. */
interface Piece {
  d: string
  box: [number, number, number, number]
  size: number
}

function pieceOf(d: string): Piece {
  const nums = d.match(/-?\d*\.?\d+(?:e-?\d+)?/g)?.map(Number) ?? []
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (let i = 0; i + 1 < nums.length; i += 2) {
    x0 = Math.min(x0, nums[i])
    x1 = Math.max(x1, nums[i])
    y0 = Math.min(y0, nums[i + 1])
    y1 = Math.max(y1, nums[i + 1])
  }
  return { d, box: [x0, y0, x1, y1], size: (x1 - x0) * (y1 - y0) }
}

/**
 * The outline of one place, cut to its main landmass and the islands near
 * it: far-off territories (French Guiana for France, Alaska for the US)
 * would shrink the shape people know to a dot. Paths are d3-geo output, so
 * absolute M/L/Z commands only.
 */
export function outlineOf(paths: string[]): { d: string; viewBox: string } | undefined {
  const pieces = paths
    .flatMap((d) => d.split(/(?=M)/))
    .filter((d) => d.trim())
    .map(pieceOf)
  if (pieces.length === 0) return undefined
  const main = pieces.reduce((a, b) => (b.size > a.size ? b : a))
  const [mx0, my0, mx1, my1] = main.box
  const reach = Math.max(Math.hypot(mx1 - mx0, my1 - my0), 6) * 1.5
  const [cx, cy] = [(mx0 + mx1) / 2, (my0 + my1) / 2]
  const kept = pieces.filter(({ box: [x0, y0, x1, y1] }) => Math.hypot((x0 + x1) / 2 - cx, (y0 + y1) / 2 - cy) <= reach)
  const x0 = Math.min(...kept.map((p) => p.box[0]))
  const y0 = Math.min(...kept.map((p) => p.box[1]))
  const x1 = Math.max(...kept.map((p) => p.box[2]))
  const y1 = Math.max(...kept.map((p) => p.box[3]))
  const pad = Math.max(x1 - x0, y1 - y0) * 0.06
  return {
    d: kept.map((p) => p.d).join(''),
    viewBox: `${x0 - pad} ${y0 - pad} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad}`,
  }
}
