import { formatClock, formatShortDate } from '../../app/format'
import type { SeriesPoint } from './stats'

const WIDTH = 326
const HEIGHT = 104
const BASE_Y = 84
const TOP_Y = 27.5
const BOTTOM_Y = 69.5
const MARGIN_X = 24

export function LineChart({ points, label }: { points: SeriesPoint[]; label: string }) {
  const values = points.map((p) => p.seconds)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = WIDTH - 2 * MARGIN_X
  const coords = points.map((p, i) => ({
    x: points.length === 1 ? WIDTH / 2 : MARGIN_X + (span * i) / (points.length - 1),
    y: max === min ? (TOP_Y + BOTTOM_Y) / 2 : BOTTOM_Y - ((p.seconds - min) / (max - min)) * (BOTTOM_Y - TOP_Y),
    point: p,
  }))
  const last = coords.length - 1
  return (
    <svg className="line-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height={HEIGHT} role="img" aria-label={label}>
      <line x1="0" y1={BASE_Y} x2={WIDTH} y2={BASE_Y} className="line-chart-axis" />
      <polyline points={coords.map((c) => `${c.x},${c.y}`).join(' ')} className="line-chart-line" />
      <g className="line-chart-dots">
        {coords.map((c, i) => (
          <circle key={c.point.date} cx={c.x} cy={c.y} r={i === last ? 6 : 5} />
        ))}
      </g>
      <g className="line-chart-values" textAnchor="middle">
        {coords.map((c) => (
          <text key={c.point.date} x={c.x} y={c.y - 11.5}>
            {formatClock(c.point.seconds)}
          </text>
        ))}
      </g>
      <g className="line-chart-dates" textAnchor="middle">
        {coords.map((c, i) => (
          // Pas de collision : seules les dates aux extrémités sont écrites si la courbe est dense.
          (i === 0 || i === last || coords.length <= 4) && (
            <text key={c.point.date} x={c.x} y={100}>
              {formatShortDate(new Date(c.point.date))}
            </text>
          )
        ))}
      </g>
    </svg>
  )
}
