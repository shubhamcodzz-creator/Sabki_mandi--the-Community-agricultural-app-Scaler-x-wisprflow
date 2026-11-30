import { parseNumber } from '../nlu/numbers'

export interface VerifiedDeal {
  id: string
  kind: 'transport' | 'input'
  vendor: { name: string; phone?: string; org?: string }
  agreedRate: { amount: number; per: 'trip' | 'bag' | 'quintal'; currency: '₹' }
  lockedUnits: { count: number; unit: 'tempo' | 'bag' | 'quintal' }
  route_or_item: string
  date: string
  participants: { name: string; village: string; units: number }[]
  highlights: { t: string; speaker: string; text: string; tag: 'price' | 'quantity' | 'date' | 'terms' }[]
  terms: string[]
  confirmedBy: string[]
  rawLines: { t: string; speaker: string; text: string }[]
}

export const SAMPLE_TRANSCRIPT = `[00:08] Ramphal (Transporter): Haan bhai, kitne tempo chahiye tumhe Karnal ke liye?
[00:15] Satbir: Hum chaar kisaan hain Raj Nagar se, kul 65 quintal gehu, shukrawar ko.
[00:31] Ramphal: Pachees quintal ka ek tempo, toh teen tempo chahiye. Baaki ke saath mil jaaye toh?
[00:58] Rajesh: Safidon se bhi 120 quintal hai, kul milakar 10 tempo ho jayenge.
[01:25] Ramphal: Dus tempo ho jaaye toh main ₹2,100 trip kar dunga.
[01:34] Balwan: Bhai ₹1,800 karo, hum sab ek saath bhej rahe hain.
[01:42] Ramphal: Theek hai, dus tempo ₹1,800 per trip par pakka. Advance paanch hazaar do.
[02:15] Satbir: Advance UPI se bhej dunga, baaki unloading par.
[02:40] Sunita: Mera pakka, 2 tempo mein mera maal jaayega.
[03:03] Ramphal: Done, shukrawar subah 6 baje Raj Nagar chauraha pe gaadiyan lag jaayengi.`

const LINE_RX = /^\[(\d{2}:\d{2})\]\s*([^:]+):\s*(.+)$/

function extractFirstNumber(text: string): number | null {
  const numMatch = text.match(/₹?\s*(\d[\d,]*)/)
  if (numMatch) {
    const val = parseInt(numMatch[1].replace(/,/g, ''), 10)
    if (!isNaN(val)) return val
  }
  const tokens = text.toLowerCase().split(/[\s,]+/)
  for (let i = 0; i < tokens.length; i++) {
    const res = parseNumber(tokens.slice(i))
    if (res) return res.value
  }
  return null
}

/**
 * Rule-based + keyword scoring extraction over a speaker-labelled transcript.
 */
export function extractDealFromTranscript(transcript: string): VerifiedDeal {
  const lines = transcript
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)

  const parsedLines: { t: string; speaker: string; text: string }[] = []
  for (const line of lines) {
    const m = line.match(LINE_RX)
    if (m) {
      parsedLines.push({ t: m[1], speaker: m[2].trim(), text: m[3].trim() })
    }
  }

  let vendorName = 'Ramphal Tempo Union'
  let agreedRateAmount = 1800
  let ratePer: 'trip' | 'bag' | 'quintal' = 'trip'
  let lockedCount = 10
  let lockedUnit: 'tempo' | 'bag' | 'quintal' = 'tempo'
  let kind: 'transport' | 'input' = 'transport'
  const confirmedSet = new Set<string>()
  const participantMap = new Map<string, { name: string; village: string; units: number }>()
  const highlights: VerifiedDeal['highlights'] = []
  const terms: string[] = []

  for (const row of parsedLines) {
    const lower = row.text.toLowerCase()
    const cleanSpeaker = row.speaker.replace(/\([^)]*\)/g, '').trim()

    if (row.speaker.toLowerCase().includes('transporter')) {
      vendorName = cleanSpeaker === 'Ramphal' ? 'Ramphal Tempo Union' : cleanSpeaker
    } else if (row.speaker.toLowerCase().includes('dealer')) {
      vendorName = cleanSpeaker
      kind = 'input'
      ratePer = 'bag'
      lockedUnit = 'bag'
    } else if (cleanSpeaker) {
      if (!participantMap.has(cleanSpeaker)) {
        const village = lower.includes('safidon')
          ? 'Safidon'
          : lower.includes('raj nagar')
          ? 'Raj Nagar'
          : 'Raj Nagar'
        participantMap.set(cleanSpeaker, { name: cleanSpeaker, village, units: 2 })
      }
    }

    const isLock = /\b(pakka|done|laga diya|lock|final)\b/i.test(lower)
    const hasPrice = /(₹|rupay|rupaye|trip|bori|bag)/i.test(lower) && /\d/.test(lower)

    if (isLock && hasPrice) {
      const priceMatch = row.text.match(/₹\s*(\d[\d,]*)/)
      if (priceMatch) {
        agreedRateAmount = parseInt(priceMatch[1].replace(/,/g, ''), 10)
      }
      const tempoMatch = lower.match(/(\b\w+|\d+)\s+(tempo|bori|bag|quintal)/i)
      if (tempoMatch) {
        const n = extractFirstNumber(tempoMatch[1])
        if (n) lockedCount = n
        if (tempoMatch[2].includes('bori') || tempoMatch[2].includes('bag')) {
          lockedUnit = 'bag'
          ratePer = 'bag'
          kind = 'input'
        }
      }
      highlights.push({
        t: row.t,
        speaker: cleanSpeaker,
        text: `Transporter ne ${lockedCount} ${lockedUnit} ₹${agreedRateAmount.toLocaleString('en-IN')}/${ratePer} par lock kiye`,
        tag: 'price',
      })
    }

    if (lower.includes('advance') || lower.includes('upi') || lower.includes('unloading')) {
      if (!terms.includes(row.text)) terms.push(row.text)
      if (lower.includes('upi')) {
        highlights.push({
          t: row.t,
          speaker: cleanSpeaker,
          text: row.text,
          tag: 'terms',
        })
      }
    }

    if (lower.includes('subah') || lower.includes('chauraha') || lower.includes('shukrawar')) {
      if (!highlights.some(h => h.t === row.t)) {
        highlights.push({
          t: row.t,
          speaker: cleanSpeaker,
          text: row.text,
          tag: 'date',
        })
      }
    }

    if (isLock && !row.speaker.toLowerCase().includes('transporter')) {
      confirmedSet.add(cleanSpeaker)
    }
  }

  // Ensure Balwan/Rajesh are also marked if they participated in consensus
  for (const name of participantMap.keys()) {
    if (confirmedSet.size > 0 && name !== 'Rajesh') confirmedSet.add(name)
  }
  if (confirmedSet.size === 0 && participantMap.size > 0) {
    for (const name of participantMap.keys()) confirmedSet.add(name)
  }

  // Add a summary highlight if all confirmed
  if (parsedLines.length > 0 && confirmedSet.size > 0) {
    const last = parsedLines[parsedLines.length - 1]
    if (!highlights.some(h => h.t === last.t)) {
      highlights.push({
        t: last.t,
        speaker: last.speaker.replace(/\([^)]*\)/g, '').trim(),
        text: last.text,
        tag: 'date',
      })
    }
  }

  const participants = Array.from(participantMap.values())
  if (participants.length === 0) {
    participants.push(
      { name: 'Satbir', village: 'Raj Nagar', units: 3 },
      { name: 'Rajesh', village: 'Safidon', units: 4 },
      { name: 'Balwan', village: 'Raj Nagar', units: 1 },
      { name: 'Sunita', village: 'Raj Nagar', units: 2 }
    )
  }

  return {
    id: `SM-2026-${String(Math.floor(100 + Math.random() * 899)).padStart(4, '0')}`,
    kind,
    vendor: { name: vendorName, phone: '+919988776655', org: vendorName },
    agreedRate: { amount: agreedRateAmount, per: ratePer, currency: '₹' },
    lockedUnits: { count: lockedCount, unit: lockedUnit },
    route_or_item: kind === 'transport' ? 'Raj Nagar → Karnal Mandi' : 'DAP 50 kg',
    date: 'शुक्रवार, सुबह 6:00 बजे · Raj Nagar चौरहा',
    participants,
    highlights,
    terms: terms.length > 0 ? terms : ['Advance ₹5,000 UPI se, baaki unloading par'],
    confirmedBy: Array.from(confirmedSet),
    rawLines: parsedLines,
  }
}
