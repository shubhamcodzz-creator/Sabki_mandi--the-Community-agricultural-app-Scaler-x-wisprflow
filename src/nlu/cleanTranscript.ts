import { SELF_CORRECT_MARKERS } from './dictionary'
import { devanagariToAscii } from './numbers'

const FILLERS = [
  'umm','uhh','uh','hmm','ahem','wo','वो','अं','हाँ तो','toh','तो','ji',
  'thoda','matlab','मतलब सुनो','acha','अच्छा','ok','okay','haan toh','haan so',
]

const FILLER_RX = new RegExp(`\\b(${FILLERS.join('|')})\\b`, 'gi')

/**
 * Step 1: Normalise raw transcript
 * - Devanagari digits → ASCII
 * - Lowercase Latin portions
 * - Strip filler words
 * - Normalise ellipsis and punctuation
 */
export function normalise(raw: string): string {
  let s = devanagariToAscii(raw)
  // Lowercase only ASCII range to preserve Devanagari case
  s = s.replace(/[a-zA-Z]+/g, m => m.toLowerCase())
  s = s.replace(FILLER_RX, ' ')
  // Normalise ellipsis/pauses to a single PAUSE token
  s = s.replace(/\.{2,}|—|–|\[pause\]/gi, ' __PAUSE__ ')
  // Strip extra spaces
  s = s.replace(/\s+/g, ' ').trim()
  return s
}

/**
 * Step 2: Self-correction resolution
 * When a correction marker appears, the slot value *before* the marker
 * of the same type is replaced by the slot value *after* it.
 *
 * We handle this at a text level by finding patterns:
 * <value> [PAUSE] <marker> <corrected value>  → keep only <corrected value>
 *
 * Also handles: "15 quintal... nahi 18 quintal" → "18 quintal"
 */
export function resolveSelfCorrections(normalised: string): string {
  let s = normalised

  // Pattern: number + unit + (PAUSE or nothing) + marker + number + unit
  // Removes the first number+unit, keeps the second
  const numberUnitRx = /(\d+(?:\.\d+)?)\s+(\w+)\s+(?:__PAUSE__\s*)?(?:nahi|nahin|नहीं|matlab|sorry|ruko|no wait|i mean|actually)\s+(\d+(?:\.\d+)?)\s+(\w+)/gi
  s = s.replace(numberUnitRx, (_m, _n1, _u1, n2, u2) => `${n2} ${u2}`)

  // Generic: drop everything before correction marker + keep rest
  const markerRx = new RegExp(
    `[^.!?]*?\\s(?:${SELF_CORRECT_MARKERS.map(m => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s`,
    'gi'
  )
  s = s.replace(markerRx, ' ')

  // Remove leftover PAUSE tokens
  s = s.replace(/__PAUSE__/g, ' ')
  s = s.replace(/\s+/g, ' ').trim()
  return s
}

/** Full cleaning pipeline: normalise → resolve corrections */
export function cleanTranscript(raw: string): { cleaned: string; original: string } {
  const original = raw
  const normed = normalise(raw)
  const cleaned = resolveSelfCorrections(normed)
  return { cleaned, original }
}
