import React from 'react'

interface BigButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'mustard' | 'chilli'
  size?: 'lg' | 'md' | 'sm'
  block?: boolean
  hi: string
  en?: string
  icon?: React.ReactNode
}

export function BigButton({
  variant = 'primary',
  size = 'lg',
  block = true,
  hi,
  en,
  icon,
  className = '',
  ...rest
}: BigButtonProps) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'lg' ? 'btn-lg' : size === 'sm' ? 'btn-sm' : '',
    block ? 'btn-block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button type="button" className={classes} {...rest}>
      {icon}
      <span>
        {hi}
        {en && <span style={{ fontWeight: 600, opacity: 0.85, marginLeft: '6px', fontSize: '14px' }}>· {en}</span>}
      </span>
    </button>
  )
}
