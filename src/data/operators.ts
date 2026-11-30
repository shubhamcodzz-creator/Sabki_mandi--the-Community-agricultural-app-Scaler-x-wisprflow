/** Transport operators seed data */
export interface TransportOperator {
  id: string
  name: string
  vehicleType: 'tempo' | 'truck' | 'canter'
  vehicleLabel: string
  capacityQtl: number
  baseArea: string
  rateToKarnal?: number    // ₹ per trip
  rateToAzadpur?: number
  pooledRate?: number      // ₹ per trip when 10+ vehicles
  pooledThreshold: number  // vehicles needed for pooled rate
  rating: number
  phone: string
  availableVehicles: number
}

export const TRANSPORTERS: TransportOperator[] = [
  {
    id: 't1', name: 'Harpal Tempo Service', vehicleType: 'tempo',
    vehicleLabel: 'Tempo (25 qtl)', capacityQtl: 25, baseArea: 'Jind',
    rateToKarnal: 2400, pooledRate: 1800, pooledThreshold: 10,
    rating: 4.6, phone: '+919876543210', availableVehicles: 4,
  },
  {
    id: 't2', name: 'Kuldeep Transport', vehicleType: 'truck',
    vehicleLabel: '407 Truck (60 qtl)', capacityQtl: 60, baseArea: 'Safidon',
    rateToAzadpur: 5200, pooledRate: 4200, pooledThreshold: 5,
    rating: 4.4, phone: '+919812345678', availableVehicles: 2,
  },
  {
    id: 't3', name: 'Ramphal Tempo Union', vehicleType: 'tempo',
    vehicleLabel: 'Tempo fleet (25 qtl)', capacityQtl: 25, baseArea: 'Raj Nagar',
    rateToKarnal: 2400, pooledRate: 1800, pooledThreshold: 10,
    rating: 4.8, phone: '+919988776655', availableVehicles: 11,
  },
  {
    id: 't4', name: 'Jaswant Carrier', vehicleType: 'canter',
    vehicleLabel: 'Canter (40 qtl)', capacityQtl: 40, baseArea: 'Narwana',
    rateToAzadpur: 6800, pooledRate: 5500, pooledThreshold: 4,
    rating: 4.3, phone: '+919765432109', availableVehicles: 3,
  },
]

/** Input dealers seed data */
export interface InputDealer {
  id: string
  name: string
  location: string
  distanceKm: number
  products: InputProduct[]
  phone: string
  rating: number
  isOpen: boolean
}

export interface InputProduct {
  key: string
  nameHi: string
  nameEn: string
  unit: string
  weightKg: number
  retailPrice: number
  bulkTiers: { minQty: number; price: number }[]
}

export const INPUT_DEALERS: InputDealer[] = [
  {
    id: 'd1', name: 'Kisan Beej Bhandar', location: 'Jind Market', distanceKm: 3,
    phone: '+919111222333', rating: 4.7, isOpen: true,
    products: [
      {
        key: 'dap', nameHi: 'डीएपी', nameEn: 'DAP 50 kg', unit: 'bag', weightKg: 50,
        retailPrice: 1350,
        bulkTiers: [{ minQty: 50, price: 1265 }, { minQty: 100, price: 1235 }],
      },
    ],
  },
  {
    id: 'd2', name: 'Gill Agro Centre', location: 'Safidon', distanceKm: 10,
    phone: '+919222333444', rating: 4.5, isOpen: true,
    products: [
      {
        key: 'urea', nameHi: 'यूरिया', nameEn: 'Urea 45 kg', unit: 'bag', weightKg: 45,
        retailPrice: 267,
        bulkTiers: [{ minQty: 50, price: 262 }],
      },
    ],
  },
  {
    id: 'd3', name: 'Haryana Seeds Corner', location: 'Karnal', distanceKm: 62,
    phone: '+919333444555', rating: 4.8, isOpen: true,
    products: [
      {
        key: 'seed_wheat', nameHi: 'गेहूं बीज HD-3086', nameEn: 'Wheat Seed HD-3086 40kg', unit: 'bag', weightKg: 40,
        retailPrice: 1650,
        bulkTiers: [{ minQty: 50, price: 1540 }],
      },
    ],
  },
  {
    id: 'd4', name: 'Sharma Krishi Kendra', location: 'Narwana', distanceKm: 22,
    phone: '+919444555666', rating: 4.4, isOpen: false,
    products: [
      {
        key: 'potash', nameHi: 'पोटाश (MOP)', nameEn: 'Potash MOP 50 kg', unit: 'bag', weightKg: 50,
        retailPrice: 1800,
        bulkTiers: [{ minQty: 50, price: 1700 }],
      },
    ],
  },
]
