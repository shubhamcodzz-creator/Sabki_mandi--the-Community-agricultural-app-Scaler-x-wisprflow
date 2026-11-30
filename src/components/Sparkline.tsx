interface SparklineProps {
  points: number[]
  trend: 'up' | 'down' | 'flat'
  trendPct: number
}

export function Sparkline({ points, trend, trendPct }: SparklineProps) {
  const w = 64
  const h = 22
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = max - min || 1

  const coords = points
    .map((p, idx) => {
      const x = (idx / Math.max(1, points.length - 1)) * (w - 4) + 2
      const y = h - 3 - ((p - min) / range) * (h - 6)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  const color = trend === 'down' ? 'var(--chilli)' : 'var(--green-700)'

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinejoin="miter"
          points={coords}
        />
      </svg>
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          fontSize: '13px',
          fontWeight: 800,
          color,
        }}
      >
        {trend === 'up' && (
          <span
            style={{
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderBottom: `8px solid ${color}`,
            }}
          />
        )}
        {trend === 'down' && (
          <span
            style={{
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderTop: `8px solid ${color}`,
            }}
          />
        )}
        {trendPct > 0 ? `${trendPct}%` : '0%'}
      </span>
    </div>
  )
}
