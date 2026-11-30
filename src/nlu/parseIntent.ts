import { CROPS, INPUTS, UNITS, MANDIS, INTENT_POST, INTENT_SEARCH } from './dictionary'
import { parseNumber } from './numbers'
import { resolveDate } from './dates'
import { cleanTranscript } from './cleanTranscript'

export interface Slot<T> {
  value: T
  confidence: number  // 0–1; < 0.6 → show mustard check flag
}

export type IntentType = 'post' | 'search' | 'unknown'

export interface ParsedIntent {
  intent: Slot<IntentType>
  crop: Slot<string> | null           // canonical crop/input key
  cropDisplay: Slot<string> | null    // human-readable
  quantity: Slot<number> | null
  unit: Slot<string> | null           // 'quintal' | 'bori' | 'peti' | 'kg' | 'tempo' | 'truck'
  date: Slot<string> | null           // ISO date string
  dateDisplay: Slot<string> | null    // Hindi display
  mandi: Slot<string> | null          // canonical mandi name
  price: Slot<number> | null          // optional ₹ if mentioned
  raw: string
  cleaned: string
}

/** Main entry: parse a voice transcript into structured slots */
export function parseIntent(raw: string, baseDate: Date = new Date()): ParsedIntent {
  const { cleaned } = cleanTranscript(raw)
  const tokens = cleaned.toLowerCase().split(/\s+/)

  const result: ParsedIntent = {
    intent: { value: 'unknown', confidence: 0.5 },
    crop: null,
    cropDisplay: null,
    quantity: null,
    unit: null,
    date: null,
    dateDisplay: null,
    mandi: null,
    price: null,
    raw,
    cleaned,
  }

  // ── Intent detection ───────────────────────────────
  const joined = tokens.join(' ')
  const postScore  = INTENT_POST.filter(k => joined.includes(k)).length
  const searchScore = INTENT_SEARCH.filter(k => joined.includes(k)).length
  if (postScore > searchScore) {
    result.intent = { value: 'post', confidence: Math.min(0.6 + postScore * 0.1, 1) }
  } else if (searchScore > 0) {
    result.intent = { value: 'search', confidence: Math.min(0.6 + searchScore * 0.1, 1) }
  } else {
    // Default to post for statements, search for questions
    const isQuestion = raw.includes('?') || joined.includes('kya') || joined.includes('kitna')
    result.intent = { value: isQuestion ? 'search' : 'post', confidence: 0.55 }
  }

  // ── Crop / Input extraction ────────────────────────
  for (const [key, aliases] of Object.entries(CROPS)) {
    for (const alias of aliases) {
      if (joined.includes(alias.toLowerCase())) {
        const display = cropDisplay(key)
        result.crop = { value: key, confidence: 0.9 }
        result.cropDisplay = { value: display, confidence: 0.9 }
        break
      }
    }
    if (result.crop) break
  }
  if (!result.crop) {
    for (const [key, aliases] of Object.entries(INPUTS)) {
      for (const alias of aliases) {
        if (joined.includes(alias.toLowerCase())) {
          result.crop = { value: key, confidence: 0.85 }
          result.cropDisplay = { value: inputDisplay(key), confidence: 0.85 }
          break
        }
      }
      if (result.crop) break
    }
  }

  // ── Quantity + Unit extraction ─────────────────────
  for (let i = 0; i < tokens.length; i++) {
    const numResult = parseNumber(tokens.slice(i))
    if (numResult) {
      const afterNum = tokens.slice(i + numResult.consumed)
      const unitMatch = matchUnit(afterNum)
      if (unitMatch) {
        result.quantity = { value: numResult.value, confidence: 0.9 }
        result.unit = { value: unitMatch.key, confidence: 0.9 }
        i += numResult.consumed + unitMatch.consumed - 1
        continue
      }
      // Number without unit — still capture if no quantity yet
      if (!result.quantity) {
        result.quantity = { value: numResult.value, confidence: 0.6 }
      }
      i += numResult.consumed - 1
    }
  }

  // ── Mandi / Location ──────────────────────────────
  for (const mandi of MANDIS) {
    for (const alias of mandi.aliases) {
      if (joined.includes(alias.toLowerCase())) {
        result.mandi = { value: mandi.name, confidence: 0.9 }
        break
      }
    }
    if (result.mandi) break
  }

  // ── Date ──────────────────────────────────────────
  const dateResult = resolveDate(tokens, baseDate)
  if (dateResult) {
    result.date = { value: dateResult.iso, confidence: 0.85 }
    result.dateDisplay = { value: dateResult.display, confidence: 0.85 }
  }

  // ── Price ─────────────────────────────────────────
  const priceRx = /(?:₹|rupay|rupaye|rs\.?)\s*(\d[\d,]*)/i
  const priceMatch = raw.match(priceRx)
  if (priceMatch) {
    result.price = { value: parseInt(priceMatch[1].replace(/,/g, '')), confidence: 0.85 }
  }

  return result
}

// ── Helpers ────────────────────────────────────────

function matchUnit(tokens: string[]): { key: string; consumed: number } | null {
  if (!tokens.length) return null
  const t = tokens[0].toLowerCase()
  for (const [key, aliases] of Object.entries(UNITS)) {
    if (aliases.some(a => t.includes(a.toLowerCase()) || a.toLowerCase().includes(t))) {
      return { key, consumed: 1 }
    }
  }
  return null
}

const CROP_DISPLAY: Record<string, string> = {
  wheat: 'गेहूं · Wheat',
  tomato: 'टमाटर · Tomato',
  onion: 'प्याज · Onion',
  paddy: 'धान · Paddy',
  mustard: 'सरसों · Mustard',
  potato: 'आलू · Potato',
  sugarcane: 'गन्ना · Sugarcane',
  bajra: 'बाजरा · Bajra',
  maize: 'मक्का · Maize',
  cotton: 'कपास · Cotton',
}

function cropDisplay(key: string): string {
  return CROP_DISPLAY[key] ?? key
}

const INPUT_DISPLAY: Record<string, string> = {
  urea: 'यूरिया · Urea',
  dap: 'डीएपी · DAP',
  potash: 'पोटाश · Potash (MOP)',
  seed_wheat: 'गेहूं बीज · Wheat Seed',
  seed_generic: 'बीज · Seed',
  pesticide: 'दवाई · Pesticide',
}

function inputDisplay(key: string): string {
  return INPUT_DISPLAY[key] ?? key
}
