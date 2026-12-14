import type { Figure } from '../game/types'

const points = (ps: [number, number][]) => ps.map((p) => p.join(',')).join(' ')

/** A small right-angle square in the corner at `at`, turned between the two other points. */
function rightAngle([at, a, b]: [[number, number], [number, number], [number, number]]) {
  const unit = ([x, y]: [number, number]) => {
    const l = Math.hypot(x - at[0], y - at[1])
    return [((x - at[0]) / l) * 11, ((y - at[1]) / l) * 11]
  }
  const [ux, uy] = unit(a)
  const [vx, vy] = unit(b)
  return `M${at[0] + ux},${at[1] + uy}L${at[0] + ux + vx},${at[1] + uy + vy}L${at[0] + vx},${at[1] + vy}`
}

/** A puzzle's drawing: lines and shapes in one ink, labels over them. */
export function PuzzleFigure({ figure }: { figure: Figure }) {
  const [w, h] = figure.size
  return (
    <svg className="puzzle-figure" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Diagram">
      {figure.polygons?.map((p, i) => (
        <polygon key={`p${i}`} points={points(p)} />
      ))}
      {figure.circles?.map(([cx, cy, r], i) => (
        <circle key={`c${i}`} cx={cx} cy={cy} r={r} />
      ))}
      {figure.lines?.map(([x1, y1, x2, y2], i) => (
        <line key={`l${i}`} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}
      {figure.rightAngles?.map((corner, i) => (
        <path key={`r${i}`} className="puzzle-right-angle" d={rightAngle(corner)} />
      ))}
      {figure.dots?.map(([x, y], i) => (
        <circle key={`d${i}`} className="puzzle-dot" cx={x} cy={y} r={2.5} />
      ))}
      {figure.labels?.map(([x, y, text], i) => (
        <text key={`t${i}`} x={x} y={y} className={text === 'x' || text === '?' ? 'is-unknown' : undefined}>
          {text}
        </text>
      ))}
    </svg>
  )
}
