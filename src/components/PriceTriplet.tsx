interface PriceTripletProps {
  min: number
  modal: number
  max: number
  unit?: string
}

export function PriceTriplet({ min, modal, max, unit = '/क्विंटल' }: PriceTripletProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '6px',
        marginTop: '8px',
      }}
    >
      <div
        style={{
          border: '1.5px solid var(--green-900)',
          borderRadius: 'var(--radius)',
          padding: '6px 4px',
          textAlign: 'center',
          background: 'var(--paper)',
        }}
      >
        <div style={{ fontSize: '12px', color: 'var(--ink-soft)', fontWeight: 600 }}>
          न्यूनतम · Min
        </div>
        <div className="font-mono fw-800" style={{ fontSize: '18px', color: 'var(--ink)' }}>
          ₹{min.toLocaleString('en-IN')}
        </div>
      </div>

      <div
        style={{
          border: '2px solid var(--green-900)',
          borderRadius: 'var(--radius)',
          padding: '6px 4px',
          textAlign: 'center',
          background: 'var(--mustard-500)',
        }}
      >
        <div style={{ fontSize: '12px', color: 'var(--green-900)', fontWeight: 800 }}>
          मोडल · Modal
        </div>
        <div className="font-mono fw-800" style={{ fontSize: '22px', color: 'var(--green-900)', lineHeight: 1.1 }}>
          ₹{modal.toLocaleString('en-IN')}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--green-900)', fontWeight: 600 }}>{unit}</div>
      </div>

      <div
        style={{
          border: '1.5px solid var(--green-900)',
          borderRadius: 'var(--radius)',
          padding: '6px 4px',
          textAlign: 'center',
          background: 'var(--paper)',
        }}
      >
        <div style={{ fontSize: '12px', color: 'var(--ink-soft)', fontWeight: 600 }}>
          अधिकतम · Max
        </div>
        <div className="font-mono fw-800" style={{ fontSize: '18px', color: 'var(--ink)' }}>
          ₹{max.toLocaleString('en-IN')}
        </div>
      </div>
    </div>
  )
}
