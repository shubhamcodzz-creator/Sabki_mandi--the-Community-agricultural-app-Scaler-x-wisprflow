interface StampBadgeProps {
  hi: string
  en: string
  tone?: 'blue' | 'chilli' | 'green'
  rotateDeg?: number
}

const TONE_COLORS = {
  blue: { border: 'var(--stamp-blue)', text: 'var(--stamp-blue)', bg: 'rgba(36,59,122,0.08)' },
  chilli: { border: 'var(--chilli)', text: 'var(--chilli)', bg: 'rgba(179,38,30,0.08)' },
  green: { border: 'var(--green-700)', text: 'var(--green-900)', bg: 'rgba(30,91,46,0.1)' },
}

export function StampBadge({ hi, en, tone = 'blue', rotateDeg = -5 }: StampBadgeProps) {
  const c = TONE_COLORS[tone]
  return (
    <span
      style={{
        display: 'inline-block',
        transform: `rotate(${rotateDeg}deg)`,
        border: `3px double ${c.border}`,
        color: c.text,
        background: c.bg,
        padding: '3px 8px',
        fontSize: '12px',
        fontWeight: 800,
        letterSpacing: '0.6px',
        lineHeight: 1.2,
        textAlign: 'center',
        borderRadius: '2px',
        opacity: 0.92,
      }}
    >
      <span style={{ display: 'block' }}>{hi}</span>
      <span style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase' }}>{en}</span>
    </span>
  )
}
