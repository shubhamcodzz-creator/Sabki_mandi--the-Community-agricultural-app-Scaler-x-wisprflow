import { WEEKDAYS, RELATIVE_DAYS } from './dictionary'

/**
 * Resolve a date reference from NLU tokens to an ISO date string.
 * baseDate defaults to today (from the caller, for testability).
 */
export function resolveDate(tokens: string[], baseDate: Date = new Date()): {
  iso: string
  display: string
  consumed: number
} | null {
  const src = tokens.map(t => t.toLowerCase())

  // "agle/next <weekday>" → next such weekday strictly after baseDate
  const aglaIdx = src.findIndex(t => t === 'agle' || t === 'next' || t === 'agli')
  if (aglaIdx !== -1 && tokens[aglaIdx + 1]) {
    const wd = resolveWeekday(src[aglaIdx + 1], baseDate, true)
    if (wd) return { ...wd, consumed: 2 }
  }

  // Bare weekday (without agle) → nearest upcoming including today
  for (let i = 0; i < src.length; i++) {
    if (WEEKDAYS[src[i]] !== undefined) {
      const wd = resolveWeekday(src[i], baseDate, false)
      if (wd) return { ...wd, consumed: 1 }
    }
  }

  // Relative day
  for (let i = 0; i < src.length; i++) {
    if (RELATIVE_DAYS[src[i]] !== undefined) {
      const offset = RELATIVE_DAYS[src[i]]
      const d = new Date(baseDate)
      d.setDate(d.getDate() + offset)
      return { iso: isoDate(d), display: displayDate(d, src[i]), consumed: 1 }
    }
  }

  return null
}

function resolveWeekday(token: string, base: Date, strictlyAfter: boolean): { iso: string; display: string } | null {
  const targetDay = WEEKDAYS[token]
  if (targetDay === undefined) return null
  const d = new Date(base)
  const baseDay = d.getDay() // 0=Sun
  // Map WEEKDAYS (Mon=0) to JS (Mon=1..Sun=0)
  const jsTarget = targetDay === 6 ? 0 : targetDay + 1
  let diff = jsTarget - baseDay
  if (diff < 0 || (diff === 0 && strictlyAfter)) diff += 7
  if (diff === 0 && !strictlyAfter) diff = 0
  d.setDate(d.getDate() + diff)
  return { iso: isoDate(d), display: displayDate(d, token) }
}

function isoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const WEEKDAY_DISPLAY: Record<string, string> = {
  mangalwar:'मंगलवार', mangalvaar:'मंगलवार', मंगलवार:'मंगलवार',
  budhwar:'बुधवार', budhvaar:'बुधवार', बुधवार:'बुधवार',
  guruwar:'गुरुवार', guruvaar:'गुरुवार', गुरुवार:'गुरुवार',
  shukrawar:'शुक्रवार', shukravaar:'शुक्रवार', शुक्रवार:'शुक्रवार',
  shaniwar:'शनिवार', shanivaar:'शनिवार', शनिवार:'शनिवार',
  ravivar:'रविवार', ravivaar:'रविवार', रविवार:'रविवार',
  somvar:'सोमवार', somvaar:'सोमवार', सोमवार:'सोमवार',
  tuesday:'मंगलवार', wednesday:'बुधवार', thursday:'गुरुवार',
  friday:'शुक्रवार', saturday:'शनिवार', sunday:'रविवार', monday:'सोमवार',
  aaj:'आज', kal:'कल', parso:'परसों', parson:'परसों',
}

function displayDate(d: Date, token: string): string {
  const hi = WEEKDAY_DISPLAY[token] ?? ''
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
  const eng = d.toLocaleDateString('en-IN', opts)
  return hi ? `${hi} · ${eng}` : eng
}
