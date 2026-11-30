import type { FarmerRecord } from '../data/farmers'

export interface Cluster {
  id: string
  type: 'transport' | 'input'
  cropOrInput: string
  titleHi: string
  titleEn: string
  villageAnchor: string
  members: { id: string; name: string; initials: string; village: string; qty: number }[]
  combinedQty: number
  unit: string
  windowLabel: string
  soloUnitPrice: number
  tiers: { minQty: number; label: string; unitPrice: number }[]
}

/** Haversine distance in km */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)
}

function daysBetween(aIso: string, bIso: string): number {
  const a = new Date(aIso).getTime()
  const b = new Date(bIso).getTime()
  return Math.abs(a - b) / (1000 * 60 * 60 * 24)
}

const CROP_HI: Record<string, string> = {
  wheat: 'गेहूं',
  tomato: 'टमाटर',
  onion: 'प्याज',
  mustard: 'सरसों',
}

/**
 * Simple radius-from-anchor clustering (10 km radius + ±3-day harvest window).
 * Anchor = user's location (Raj Nagar, Jind) so nearby neighbours group together.
 */
export function buildClusters(
  farmers: FarmerRecord[],
  anchorLat = 29.32,
  anchorLng = 76.31,
  radiusKm = 10,
  anchorName = 'राज नगर'
): Cluster[] {
  const withinRadius = farmers.filter(
    f => haversineKm(anchorLat, anchorLng, f.lat, f.lng) <= radiusKm
  )

  const clusters: Cluster[] = []

  // Group harvest transport clusters by crop + ±3 day window
  const byCrop = new Map<string, FarmerRecord[]>()
  for (const f of withinRadius) {
    if (!byCrop.has(f.crop)) byCrop.set(f.crop, [])
    byCrop.get(f.crop)!.push(f)
  }

  for (const [crop, list] of byCrop.entries()) {
    if (list.length < 2) continue
    // Take earliest harvest date as window anchor, group those within ±3 days
    const sorted = [...list].sort((a, b) => a.harvestDate.localeCompare(b.harvestDate))
    const anchorDate = sorted[0].harvestDate
    const group = sorted.filter(f => daysBetween(f.harvestDate, anchorDate) <= 3)
    if (group.length < 2) continue

    const combinedQty = group.reduce((sum, f) => sum + f.qtyQtl, 0)
    const cropHi = CROP_HI[crop] ?? crop
    clusters.push({
      id: `cl-trans-${crop}`,
      type: 'transport',
      cropOrInput: crop,
      titleHi: `${anchorName} के पास ${group.length} किसान — ${cropHi} कटाई इस हफ़्ते — कुल ${combinedQty} क्विंटल`,
      titleEn: `${group.length} farmers near ${anchorName} — ${crop} harvest this week — ${combinedQty} qtl`,
      villageAnchor: anchorName,
      members: group.map(f => ({
        id: f.id,
        name: f.name,
        initials: getInitials(f.name),
        village: f.village,
        qty: f.qtyQtl,
      })),
      combinedQty,
      unit: 'क्विंटल',
      windowLabel: 'इस हफ़्ते · ±3 दिन',
      soloUnitPrice: 2400, // ₹2,400 per tempo trip
      tiers: [
        { minQty: 125, label: '5–9 गाड़ी (125+ qtl)', unitPrice: 2100 },
        { minQty: 250, label: '10–15 गाड़ी (250+ qtl)', unitPrice: 1800 },
      ],
    })
  }

  // Group input clusters (DAP, Urea, Wheat Seed)
  const dapFarmers = withinRadius.filter(f => f.inputNeed?.key === 'dap')
  if (dapFarmers.length >= 2) {
    const combinedQty = dapFarmers.reduce((s, f) => s + (f.inputNeed?.qty ?? 0), 0)
    clusters.push({
      id: 'cl-input-dap',
      type: 'input',
      cropOrInput: 'dap',
      titleHi: `${anchorName} के पास ${dapFarmers.length} किसान — डीएपी (DAP) खाद ऑर्डर — कुल ${combinedQty} बोरी`,
      titleEn: `${dapFarmers.length} farmers — DAP 50kg bulk order — ${combinedQty} bags`,
      villageAnchor: anchorName,
      members: dapFarmers.map(f => ({
        id: f.id,
        name: f.name,
        initials: getInitials(f.name),
        village: f.village,
        qty: f.inputNeed?.qty ?? 0,
      })),
      combinedQty,
      unit: 'बोरी',
      windowLabel: 'अगले 3 दिन',
      soloUnitPrice: 1350,
      tiers: [
        { minQty: 50, label: '50+ बोरी', unitPrice: 1265 },
        { minQty: 100, label: '100+ बोरी', unitPrice: 1235 },
      ],
    })
  }

  const ureaFarmers = withinRadius.filter(f => f.inputNeed?.key === 'urea')
  if (ureaFarmers.length >= 2) {
    const combinedQty = ureaFarmers.reduce((s, f) => s + (f.inputNeed?.qty ?? 0), 0)
    clusters.push({
      id: 'cl-input-urea',
      type: 'input',
      cropOrInput: 'urea',
      titleHi: `${anchorName} के पास ${ureaFarmers.length} किसान — यूरिया (Urea) खाद — कुल ${combinedQty} बोरी`,
      titleEn: `${ureaFarmers.length} farmers — Urea 45kg bulk order — ${combinedQty} bags`,
      villageAnchor: anchorName,
      members: ureaFarmers.map(f => ({
        id: f.id,
        name: f.name,
        initials: getInitials(f.name),
        village: f.village,
        qty: f.inputNeed?.qty ?? 0,
      })),
      combinedQty,
      unit: 'बोरी',
      windowLabel: 'इस हफ़्ते',
      soloUnitPrice: 267,
      tiers: [{ minQty: 50, label: '50+ बोरी', unitPrice: 262 }],
    })
  }

  const seedFarmers = withinRadius.filter(f => f.inputNeed?.key === 'seed_wheat')
  if (seedFarmers.length >= 2) {
    const combinedQty = seedFarmers.reduce((s, f) => s + (f.inputNeed?.qty ?? 0), 0)
    clusters.push({
      id: 'cl-input-seed-wheat',
      type: 'input',
      cropOrInput: 'seed_wheat',
      titleHi: `${anchorName} के पास ${seedFarmers.length} किसान — गेहूं बीज (HD-3086) — कुल ${combinedQty} बोरी`,
      titleEn: `${seedFarmers.length} farmers — Wheat Seed HD-3086 40kg — ${combinedQty} bags`,
      villageAnchor: anchorName,
      members: seedFarmers.map(f => ({
        id: f.id,
        name: f.name,
        initials: getInitials(f.name),
        village: f.village,
        qty: f.inputNeed?.qty ?? 0,
      })),
      combinedQty,
      unit: 'बोरी',
      windowLabel: 'बुवाई से पहले',
      soloUnitPrice: 1650,
      tiers: [{ minQty: 50, label: '50+ बोरी', unitPrice: 1540 }],
    })
  }

  return clusters
}

export function computeClusterPrice(cluster: Cluster, totalQty: number): {
  unitPrice: number
  activeTierLabel: string
  nextTier?: { minQty: number; label: string; unitPrice: number }
} {
  let unitPrice = cluster.soloUnitPrice
  let activeTierLabel = 'अकेले · Solo'
  let nextTier: Cluster['tiers'][0] | undefined

  const sorted = [...cluster.tiers].sort((a, b) => a.minQty - b.minQty)
  for (const tier of sorted) {
    if (totalQty >= tier.minQty) {
      unitPrice = tier.unitPrice
      activeTierLabel = tier.label
    } else if (!nextTier) {
      nextTier = tier
    }
  }
  return { unitPrice, activeTierLabel, nextTier }
}
