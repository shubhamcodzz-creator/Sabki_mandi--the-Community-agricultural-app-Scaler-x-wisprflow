/* Custom inline SVG icon set — thick 2.5px stroke, squared caps, NO emoji */

interface IconProps {
  size?: number
  className?: string
}

const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
}

export function IconMic({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <rect x="9" y="2" width="6" height="11" rx="3" />
      <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  )
}

export function IconTruck({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <rect x="1" y="4" width="14" height="12" />
      <polygon points="15,8 20,8 23,12 23,16 15,16" />
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="19" cy="18" r="2.5" />
    </svg>
  )
}

export function IconSeed({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <path d="M12 21V11" />
      <path d="M12 11C12 6 7 3 3 3c0 5 3 8 9 8z" />
      <path d="M12 14c0-4 4-7 9-7 0 4-3 7-9 7z" />
      <line x1="8" y1="21" x2="16" y2="21" />
    </svg>
  )
}

export function IconBag({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <path d="M8 6h8l2 14H6L8 6z" />
      <path d="M9 6V4h6v2" />
      <line x1="9" y1="12" x2="15" y2="12" />
    </svg>
  )
}

export function IconRupee({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <line x1="6" y1="4" x2="18" y2="4" />
      <line x1="6" y1="9" x2="18" y2="9" />
      <path d="M9 4c3.5 0 5 1.8 5 5s-1.5 5-5 5H7l8 7" />
    </svg>
  )
}

export function IconPin({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

export function IconPhone({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  )
}

export function IconCheck({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <polyline points="4,12 9,17 20,6" />
    </svg>
  )
}

export function IconShare({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <line x1="8.2" y1="10.8" x2="15.8" y2="6.2" />
      <line x1="8.2" y1="13.2" x2="15.8" y2="17.8" />
    </svg>
  )
}

export function IconHome({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <polygon points="3,11 12,3 21,11" />
      <polyline points="5,11 5,21 19,21 19,11" />
      <rect x="10" y="14" width="4" height="7" />
    </svg>
  )
}

export function IconCluster({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <circle cx="8" cy="8" r="3" />
      <circle cx="16" cy="8" r="3" />
      <path d="M2 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
      <path d="M16 14h2a4 4 0 0 1 4 4v2" />
    </svg>
  )
}

export function IconReceipt({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <path d="M5 2h14v20l-3-2-4 2-4-2-3 2V2z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="16" y2="11" />
      <line x1="8" y1="15" x2="13" y2="15" />
    </svg>
  )
}

export function IconUser({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-2a6 6 0 0 1 16 0v2" />
    </svg>
  )
}

export function IconVolume({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...common} aria-hidden="true">
      <polygon points="3,9 8,9 13,4 13,20 8,15 3,15" />
      <path d="M17 8a5 5 0 0 1 0 8" />
      <path d="M20 5a9 9 0 0 1 0 14" />
    </svg>
  )
}
