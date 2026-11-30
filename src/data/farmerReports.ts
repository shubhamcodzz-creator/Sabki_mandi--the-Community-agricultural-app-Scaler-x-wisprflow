/** Peer-verified farmer reports — "आज इन्होंने बेचा" */

export interface FarmerReport {
  id: string
  name: string
  village: string
  distanceKm: number
  crop: string
  cropHi: string
  soldPrice: number    // ₹ per quintal
  quantity: number     // quintals
  mandi: string
  timeAgo: string      // display string
  verifiedBy: number   // count of verifying farmers
  verifiedIds: string[] // placeholder
}

export const FARMER_REPORTS: FarmerReport[] = [
  {
    id: 'fr1', name: 'Satbir Singh', village: 'Raj Nagar', distanceKm: 0,
    crop: 'wheat', cropHi: 'गेहूं', soldPrice: 2515, quantity: 20,
    mandi: 'Karnal', timeAgo: '2 घंटे पहले', verifiedBy: 6, verifiedIds: [],
  },
  {
    id: 'fr2', name: 'Rajesh Kumar', village: 'Safidon', distanceKm: 8,
    crop: 'wheat', cropHi: 'गेहूं', soldPrice: 2470, quantity: 15,
    mandi: 'Jind', timeAgo: '3 घंटे पहले', verifiedBy: 4, verifiedIds: [],
  },
  {
    id: 'fr3', name: 'Balwan Malik', village: 'Narwana', distanceKm: 22,
    crop: 'tomato', cropHi: 'टमाटर', soldPrice: 2650, quantity: 10,
    mandi: 'Azadpur', timeAgo: '5 घंटे पहले', verifiedBy: 3, verifiedIds: [],
  },
  {
    id: 'fr4', name: 'Sunita Devi', village: 'Assandh', distanceKm: 19,
    crop: 'onion', cropHi: 'प्याज', soldPrice: 1720, quantity: 30,
    mandi: 'Karnal', timeAgo: '4 घंटे पहले', verifiedBy: 5, verifiedIds: [],
  },
  {
    id: 'fr5', name: 'Mohan Lal', village: 'Kaithal', distanceKm: 30,
    crop: 'wheat', cropHi: 'गेहूं', soldPrice: 2540, quantity: 18,
    mandi: 'Karnal', timeAgo: '1 घंटे पहले', verifiedBy: 7, verifiedIds: [],
  },
]
