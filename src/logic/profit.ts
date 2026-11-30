import type { MandiRate } from '../data/mandiRates'

export interface ProfitComparison {
  mandi: string
  distanceKm: number
  modalPrice: number
  gross: number
  transportCost: number
  mandiFee: number
  loadingCost: number
  netProfit: number
  isWinner: boolean
}

const TEMPO_RATE_PER_KM = 24
const TEMPO_CAP_QTL = 25
const TRUCK_RATE_PER_KM = 32
const TRUCK_CAP_QTL = 60
const LOADING_PER_QTL = 12
const MANDI_FEE_RATE = 0.015 // ~1% commission + 0.5% market fee

export function estimateTransport(distanceKm: number, qtyQtl: number): number {
  if (qtyQtl <= TEMPO_CAP_QTL) {
    const trips = Math.ceil(qtyQtl / TEMPO_CAP_QTL)
    return Math.round(distanceKm * TEMPO_RATE_PER_KM * trips)
  }
  const trucks = Math.ceil(qtyQtl / TRUCK_CAP_QTL)
  return Math.round(distanceKm * TRUCK_RATE_PER_KM * trucks)
}

export function compareNetProfit(
  rates: MandiRate[],
  crop: string,
  qtyQtl = 18
): ProfitComparison[] {
  const matching = rates.filter(r => r.crop === crop)
  if (matching.length === 0) return []

  const rows: ProfitComparison[] = matching.map(r => {
    const gross = r.modal * qtyQtl
    const transportCost = estimateTransport(r.distanceKm, qtyQtl)
    const mandiFee = Math.round(gross * MANDI_FEE_RATE)
    const loadingCost = LOADING_PER_QTL * qtyQtl
    const netProfit = gross - transportCost - mandiFee - loadingCost
    return {
      mandi: r.mandi,
      distanceKm: r.distanceKm,
      modalPrice: r.modal,
      gross,
      transportCost,
      mandiFee,
      loadingCost,
      netProfit,
      isWinner: false,
    }
  })

  rows.sort((a, b) => b.netProfit - a.netProfit)
  if (rows.length > 0) rows[0].isWinner = true
  return rows.slice(0, 3)
}
