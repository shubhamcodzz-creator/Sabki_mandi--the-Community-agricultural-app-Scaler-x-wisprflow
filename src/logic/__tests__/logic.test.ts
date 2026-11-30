import { describe, it, expect } from 'vitest'
import { MANDI_RATES } from '../../data/mandiRates'
import { FARMERS } from '../../data/farmers'
import { compareNetProfit } from '../profit'
import { buildClusters, computeClusterPrice, haversineKm } from '../cluster'
import { SAMPLE_TRANSCRIPT, extractDealFromTranscript } from '../dealExtract'

describe('Profit comparison logic', () => {
  it('computes net profit and marks a single winner', () => {
    const rows = compareNetProfit(MANDI_RATES, 'wheat', 18)
    expect(rows.length).toBe(3)
    expect(rows.filter(r => r.isWinner).length).toBe(1)
    expect(rows[0].netProfit).toBeGreaterThan(rows[1].netProfit)
  })
})

describe('Cluster logic', () => {
  it('excludes farmers > 10 km from anchor and builds wheat cluster', () => {
    const clusters = buildClusters(FARMERS, 29.32, 76.31)
    const wheatCluster = clusters.find(c => c.id === 'cl-trans-wheat')
    expect(wheatCluster).toBeDefined()
    for (const m of wheatCluster!.members) {
      const f = FARMERS.find(x => x.id === m.id)!
      expect(haversineKm(29.32, 76.31, f.lat, f.lng)).toBeLessThanOrEqual(10)
    }
  })

  it('drops unit price when crossing tier threshold', () => {
    const clusters = buildClusters(FARMERS, 29.32, 76.31)
    const dapCluster = clusters.find(c => c.id === 'cl-input-dap')!
    const before = computeClusterPrice(dapCluster, 40)
    const after = computeClusterPrice(dapCluster, 60)
    expect(after.unitPrice).toBeLessThan(before.unitPrice)
  })
})

describe('Deal extraction logic', () => {
  it('extracts ₹1,800/trip, 10 tempos, Ramphal Tempo Union, and [01:42] highlight', () => {
    const deal = extractDealFromTranscript(SAMPLE_TRANSCRIPT)
    expect(deal.agreedRate.amount).toBe(1800)
    expect(deal.agreedRate.per).toBe('trip')
    expect(deal.lockedUnits.count).toBe(10)
    expect(deal.lockedUnits.unit).toBe('tempo')
    expect(deal.vendor.name).toBe('Ramphal Tempo Union')
    expect(deal.highlights.some(h => h.t === '01:42')).toBe(true)
  })
})
