import React from 'react'
import './Parchi.css'

interface ParchiProps {
  serial?: string
  tag?: string
  hero?: boolean
  perforated?: boolean
  tape?: boolean
  className?: string
  children: React.ReactNode
}

export function Parchi({
  serial,
  tag,
  hero = false,
  perforated = true,
  tape = false,
  className = '',
  children,
}: ParchiProps) {
  const classes = [
    'parchi',
    hero ? 'parchi-hero' : '',
    perforated ? 'perforated-left' : '',
    tape ? 'tape-strip' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={classes}>
      {(serial || tag) && (
        <div className="parchi-top">
          {serial && <span className="parchi-serial">पर्ची नं. {serial}</span>}
          {tag && <span className="parchi-tag">{tag}</span>}
        </div>
      )}
      {children}
    </article>
  )
}
