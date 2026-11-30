/** Seed mandi rate data — Agmarknet-style format.
 *  All values are SAMPLE DATA (नमूना डेटा), not live Agmarknet.  */

export interface MandiRate {
  id: string
  mandi: string
  distanceKm: number          // from user village Raj Nagar, Jind
  crop: string                // canonical crop key
  cropHi: string
  cropEn: string
  min: number
  modal: number
  max: number
  arrivalsQtl: number
  unit: 'quintal'
  updatedAt: string           // ISO timestamp (simulated)
  /** 7-day sparkline data points (most recent last) */
  sparkline: number[]
  trend: 'up' | 'down' | 'flat'
  trendPct: number
}

const TODAY = new Date().toISOString()

export const MANDI_RATES: MandiRate[] = [
  // ── Wheat ─────────────────────────────────────────
  {
    id: 'jind-wheat', mandi: 'Jind Anaj Mandi', distanceKm: 8,
    crop: 'wheat', cropHi: 'गेहूं', cropEn: 'Wheat',
    min: 2380, modal: 2460, max: 2540, arrivalsQtl: 4200, unit: 'quintal',
    updatedAt: TODAY, sparkline: [2310,2340,2360,2400,2420,2440,2460],
    trend: 'up', trendPct: 2.1,
  },
  {
    id: 'karnal-wheat', mandi: 'Karnal Anaj Mandi', distanceKm: 62,
    crop: 'wheat', cropHi: 'गेहूं', cropEn: 'Wheat',
    min: 2410, modal: 2490, max: 2575, arrivalsQtl: 7800, unit: 'quintal',
    updatedAt: TODAY, sparkline: [2340,2370,2390,2420,2450,2470,2490],
    trend: 'up', trendPct: 1.8,
  },
  {
    id: 'azadpur-wheat', mandi: 'Azadpur, Delhi', distanceKm: 135,
    crop: 'wheat', cropHi: 'गेहूं', cropEn: 'Wheat',
    min: 2450, modal: 2530, max: 2610, arrivalsQtl: 12000, unit: 'quintal',
    updatedAt: TODAY, sparkline: [2380,2410,2440,2470,2490,2510,2530],
    trend: 'up', trendPct: 1.5,
  },
  // ── Tomato ────────────────────────────────────────
  {
    id: 'jind-tomato', mandi: 'Jind Sabzi Mandi', distanceKm: 9,
    crop: 'tomato', cropHi: 'टमाटर', cropEn: 'Tomato',
    min: 1600, modal: 2200, max: 2900, arrivalsQtl: 380, unit: 'quintal',
    updatedAt: TODAY, sparkline: [2500,2400,2350,2300,2250,2200,2200],
    trend: 'down', trendPct: 5.2,
  },
  {
    id: 'karnal-tomato', mandi: 'Karnal Sabzi Mandi', distanceKm: 62,
    crop: 'tomato', cropHi: 'टमाटर', cropEn: 'Tomato',
    min: 1800, modal: 2400, max: 3100, arrivalsQtl: 520, unit: 'quintal',
    updatedAt: TODAY, sparkline: [2500,2450,2420,2410,2400,2400,2400],
    trend: 'flat', trendPct: 0,
  },
  {
    id: 'azadpur-tomato', mandi: 'Azadpur, Delhi', distanceKm: 135,
    crop: 'tomato', cropHi: 'टमाटर', cropEn: 'Tomato',
    min: 2100, modal: 2800, max: 3600, arrivalsQtl: 2400, unit: 'quintal',
    updatedAt: TODAY, sparkline: [2500,2550,2600,2650,2700,2750,2800],
    trend: 'up', trendPct: 8.5,
  },
  // ── Onion ─────────────────────────────────────────
  {
    id: 'jind-onion', mandi: 'Jind Sabzi Mandi', distanceKm: 9,
    crop: 'onion', cropHi: 'प्याज', cropEn: 'Onion',
    min: 1100, modal: 1550, max: 1900, arrivalsQtl: 610, unit: 'quintal',
    updatedAt: TODAY, sparkline: [1480,1500,1510,1530,1540,1545,1550],
    trend: 'up', trendPct: 0.6,
  },
  {
    id: 'karnal-onion', mandi: 'Karnal Sabzi Mandi', distanceKm: 62,
    crop: 'onion', cropHi: 'प्याज', cropEn: 'Onion',
    min: 1200, modal: 1650, max: 2000, arrivalsQtl: 900, unit: 'quintal',
    updatedAt: TODAY, sparkline: [1600,1610,1620,1630,1640,1645,1650],
    trend: 'up', trendPct: 1.2,
  },
  {
    id: 'azadpur-onion', mandi: 'Azadpur, Delhi', distanceKm: 135,
    crop: 'onion', cropHi: 'प्याज', cropEn: 'Onion',
    min: 1350, modal: 1800, max: 2250, arrivalsQtl: 5100, unit: 'quintal',
    updatedAt: TODAY, sparkline: [1700,1720,1740,1750,1770,1790,1800],
    trend: 'up', trendPct: 2.3,
  },
]
