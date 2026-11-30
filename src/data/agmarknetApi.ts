import type { MandiRate } from './mandiRates'
import { MANDI_RATES } from './mandiRates'

const AGMARKNET_ENDPOINT =
  'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070'

interface AgmarknetRecord {
  state?: string
  district?: string
  market?: string
  commodity?: string
  variety?: string
  arrival_date?: string
  min_price?: string
  max_price?: string
  modal_price?: string
}

const COMMODITY_MAP: Record<string, { crop: string; hi: string; en: string }> = {
  wheat: { crop: 'wheat', hi: 'गेहूं', en: 'Wheat' },
  tomato: { crop: 'tomato', hi: 'टमाटर', en: 'Tomato' },
  onion: { crop: 'onion', hi: 'प्याज', en: 'Onion' },
  mustard: { crop: 'mustard', hi: 'सरसों', en: 'Mustard' },
  paddy: { crop: 'paddy', hi: 'धान', en: 'Paddy' },
  potato: { crop: 'potato', hi: 'आलू', en: 'Potato' },
}

const DISTRICT_DIST_KM: Record<string, number> = {
  jind: 8,
  karnal: 62,
  panipat: 65,
  kaithal: 48,
  sonipat: 85,
  delhi: 135,
}

function mapRecord(rec: AgmarknetRecord, idx: number): MandiRate | null {
  const min = Number(rec.min_price)
  const modal = Number(rec.modal_price)
  const max = Number(rec.max_price)
  if (!rec.market || !rec.commodity || isNaN(modal) || modal <= 0) return null

  const commLower = rec.commodity.toLowerCase()
  const matched = Object.entries(COMMODITY_MAP).find(([k]) => commLower.includes(k))?.[1]
  const crop = matched?.crop ?? commLower
  const cropHi = matched?.hi ?? rec.commodity
  const cropEn = matched?.en ?? rec.commodity

  const distKey = (rec.district ?? '').toLowerCase()
  const distanceKm =
    Object.entries(DISTRICT_DIST_KM).find(([d]) => distKey.includes(d))?.[1] ?? 45

  return {
    id: `agm-${idx}-${rec.market}-${crop}`,
    mandi: `${rec.market}${rec.district ? `, ${rec.district}` : ''}`,
    distanceKm,
    crop,
    cropHi,
    cropEn,
    min: isNaN(min) || min <= 0 ? modal : min,
    modal,
    max: isNaN(max) || max <= 0 ? modal : max,
    arrivalsQtl: 0, // data.gov.in daily price resource omits arrival volume
    unit: 'quintal',
    updatedAt: rec.arrival_date ?? new Date().toISOString().split('T')[0],
    sparkline: [modal, modal, modal, modal, modal, modal, modal],
    trend: 'flat',
    trendPct: 0,
  }
}

export interface MandiFetchResult {
  rates: MandiRate[]
  source: 'agmarknet' | 'sample'
  error?: string
}

/**
 * Fetch daily mandi prices from data.gov.in (Agmarknet).
 * Falls back to local sample MANDI_RATES if no API key is configured,
 * offline, or the request fails.
 */
export async function fetchAgmarknetRates(opts?: {
  state?: string
  limit?: number
}): Promise<MandiFetchResult> {
  const apiKey = import.meta.env.VITE_DATA_GOV_API_KEY as string | undefined
  if (!apiKey) {
    return {
      rates: MANDI_RATES,
      source: 'sample',
      error: 'VITE_DATA_GOV_API_KEY not set',
    }
  }

  try {
    const params = new URLSearchParams({
      'api-key': apiKey,
      format: 'json',
      limit: String(opts?.limit ?? 30),
    })
    if (opts?.state) {
      params.set('filters[state]', opts.state)
    }

    const res = await fetch(`${AGMARKNET_ENDPOINT}?${params.toString()}`)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    const json = await res.json()
    const records: AgmarknetRecord[] = Array.isArray(json?.records) ? json.records : []
    const mapped = records.map(mapRecord).filter((r): r is MandiRate => r !== null)

    if (mapped.length === 0) {
      return { rates: MANDI_RATES, source: 'sample', error: 'No records returned' }
    }
    return { rates: mapped, source: 'agmarknet' }
  } catch (err: any) {
    return {
      rates: MANDI_RATES,
      source: 'sample',
      error: err?.message ?? 'Fetch failed',
    }
  }
}
