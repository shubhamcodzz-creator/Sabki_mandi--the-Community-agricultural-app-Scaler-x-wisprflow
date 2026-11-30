/** 25 farmers for clustering — spread within ~15 km of Raj Nagar, Jind */

export interface FarmerRecord {
  id: string
  name: string
  village: string
  lat: number    // approx WGS84
  lng: number
  crop: string   // canonical key
  qtyQtl: number
  harvestDate: string   // ISO date
  inputNeed?: { key: string; qty: number; unit: string }
  phone?: string
}

/** Raj Nagar, Jind anchor: ~29.32°N, 76.31°E */
const BASE_LAT = 29.32
const BASE_LNG = 76.31

/** Build a lat/lng offset (1° lat ≈ 111 km, 1° lng ≈ 95 km at this latitude) */
function offset(dLat: number, dLng: number) {
  return { lat: BASE_LAT + dLat, lng: BASE_LNG + dLng }
}

const today = new Date()
const daysFromToday = (n: number) => {
  const d = new Date(today)
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

export const FARMERS: FarmerRecord[] = [
  // Within 10 km (harvest this week — will cluster)
  { id:'f1', name:'Satbir Singh',   village:'Raj Nagar',  ...offset(0,0),        crop:'wheat',   qtyQtl:20, harvestDate: daysFromToday(2) },
  { id:'f2', name:'Meena Devi',     village:'Raj Nagar',  ...offset(0.01,-0.01), crop:'wheat',   qtyQtl:15, harvestDate: daysFromToday(2) },
  { id:'f3', name:'Jagdish Kumar',  village:'Kheri Maho', ...offset(0.03, 0.02), crop:'wheat',   qtyQtl:18, harvestDate: daysFromToday(3), inputNeed:{key:'seed_wheat',qty:20,unit:'bag'} },
  { id:'f4', name:'Dharampal',      village:'Mangali',    ...offset(-0.02,0.04), crop:'wheat',   qtyQtl:12, harvestDate: daysFromToday(1), inputNeed:{key:'dap',qty:20,unit:'bag'} },
  { id:'f5', name:'Veer Singh',     village:'Aleva',      ...offset(0.05, 0.03), crop:'wheat',   qtyQtl:25, harvestDate: daysFromToday(4), inputNeed:{key:'urea',qty:35,unit:'bag'} },
  { id:'f6', name:'Kamla Devi',     village:'Bhagal',     ...offset(-0.04,0.02), crop:'tomato',  qtyQtl:18, harvestDate: daysFromToday(1) },
  { id:'f7', name:'Ratan Lal',      village:'Aleva',      ...offset(0.05, 0.05), crop:'onion',   qtyQtl:30, harvestDate: daysFromToday(5) },
  { id:'f8', name:'Sukhbir',        village:'Mangali',    ...offset(-0.03,0.03), crop:'wheat',   qtyQtl:14, harvestDate: daysFromToday(2), inputNeed:{key:'dap',qty:25,unit:'bag'} },
  { id:'f9', name:'Paramjit Singh', village:'Kheri Maho', ...offset(0.02, 0.06), crop:'mustard', qtyQtl:22, harvestDate: daysFromToday(6), inputNeed:{key:'seed_wheat',qty:25,unit:'bag'} },
  { id:'f10',name:'Phoolwati',      village:'Bhagal',     ...offset(-0.05,0.01), crop:'tomato',  qtyQtl:16, harvestDate: daysFromToday(1) },
  // 5–10 km range
  { id:'f11',name:'Rajesh Kumar',   village:'Safidon',    ...offset(0.07, 0.07), crop:'wheat',   qtyQtl:20, harvestDate: daysFromToday(3), inputNeed:{key:'urea',qty:30,unit:'bag'} },
  { id:'f12',name:'Balwant Malik',  village:'Safidon',    ...offset(0.08, 0.06), crop:'wheat',   qtyQtl:18, harvestDate: daysFromToday(2) },
  { id:'f13',name:'Harbans Lal',    village:'Rohera',     ...offset(-0.04,0.06), crop:'onion',   qtyQtl:25, harvestDate: daysFromToday(5) },
  { id:'f14',name:'Nirmal Devi',    village:'Rohera',     ...offset(-0.05,0.05), crop:'onion',   qtyQtl:20, harvestDate: daysFromToday(5) },
  { id:'f15',name:'Lachhman Das',   village:'Jind Urban', ...offset(0.09, 0.0),  crop:'wheat',   qtyQtl:30, harvestDate: daysFromToday(4) },
  // 10–15 km (outside 10 km radius — should not cluster with Raj Nagar group)
  { id:'f16',name:'Mohan Lal',      village:'Kaithal',    ...offset(0.14, 0.12), crop:'wheat',   qtyQtl:18, harvestDate: daysFromToday(3) },
  { id:'f17',name:'Sunita Devi',    village:'Assandh',    ...offset(0.13,-0.10), crop:'onion',   qtyQtl:30, harvestDate: daysFromToday(5) },
  { id:'f18',name:'Surinder Singh', village:'Narwana',    ...offset(-0.13,0.14), crop:'wheat',   qtyQtl:22, harvestDate: daysFromToday(2), inputNeed:{key:'dap',qty:40,unit:'bag'} },
  { id:'f19',name:'Ramesh Chand',   village:'Narwana',    ...offset(-0.14,0.13), crop:'wheat',   qtyQtl:16, harvestDate: daysFromToday(2) },
  { id:'f20',name:'Gurmeet Kaur',   village:'Panipat',    ...offset(0.15, 0.08), crop:'tomato',  qtyQtl:12, harvestDate: daysFromToday(1) },
  // Extra variety
  { id:'f21',name:'Birbal Singh',   village:'Mangali',    ...offset(-0.02,0.05), crop:'wheat',   qtyQtl:10, harvestDate: daysFromToday(2), inputNeed:{key:'dap',qty:15,unit:'bag'} },
  { id:'f22',name:'Tara Devi',      village:'Kheri Maho', ...offset(0.04, 0.04), crop:'mustard', qtyQtl:18, harvestDate: daysFromToday(7) },
  { id:'f23',name:'Jitender',       village:'Aleva',      ...offset(0.06, 0.02), crop:'potato',  qtyQtl:40, harvestDate: daysFromToday(1) },
  { id:'f24',name:'Ramji Lal',      village:'Bhagal',     ...offset(-0.04,0.00), crop:'sugarcane',qtyQtl:80,harvestDate: daysFromToday(14) },
  { id:'f25',name:'Priya Devi',     village:'Raj Nagar',  ...offset(0.01, 0.01), crop:'wheat',   qtyQtl:12, harvestDate: daysFromToday(3), inputNeed:{key:'urea',qty:20,unit:'bag'} },
  { id:'f26',name:'Satpal Hooda',   village:'Raj Nagar',  ...offset(0.02, -0.02),crop:'tomato',  qtyQtl:22, harvestDate: daysFromToday(2), inputNeed:{key:'seed_wheat',qty:15,unit:'bag'} },

  // Safidon (29.40, 76.67) — within 10 km of Safidon
  { id:'f27',name:'Hawa Singh',     village:'Safidon',    lat:29.40, lng:76.67,    crop:'wheat',   qtyQtl:24, harvestDate: daysFromToday(2), inputNeed:{key:'dap',qty:30,unit:'bag'} },
  { id:'f28',name:'Savitri Devi',   village:'Safidon',    lat:29.41, lng:76.68,    crop:'wheat',   qtyQtl:18, harvestDate: daysFromToday(3), inputNeed:{key:'dap',qty:25,unit:'bag'} },
  { id:'f29',name:'Karamvir',       village:'Muana',      lat:29.38, lng:76.65,    crop:'wheat',   qtyQtl:20, harvestDate: daysFromToday(2), inputNeed:{key:'urea',qty:35,unit:'bag'} },
  { id:'f30',name:'Rameshwar',      village:'Muana',      lat:29.39, lng:76.64,    crop:'onion',   qtyQtl:28, harvestDate: daysFromToday(4), inputNeed:{key:'urea',qty:25,unit:'bag'} },
  { id:'f31',name:'Bimla Devi',     village:'Safidon',    lat:29.42, lng:76.66,    crop:'onion',   qtyQtl:22, harvestDate: daysFromToday(4), inputNeed:{key:'seed_wheat',qty:30,unit:'bag'} },
  { id:'f32',name:'Om Prakash',     village:'Singhana',   lat:29.43, lng:76.69,    crop:'wheat',   qtyQtl:16, harvestDate: daysFromToday(3), inputNeed:{key:'seed_wheat',qty:25,unit:'bag'} },

  // Narwana (29.60, 76.11) — within 10 km of Narwana
  { id:'f33',name:'Dilbag Singh',   village:'Narwana',    lat:29.60, lng:76.11,    crop:'wheat',   qtyQtl:25, harvestDate: daysFromToday(2), inputNeed:{key:'dap',qty:35,unit:'bag'} },
  { id:'f34',name:'Kanta Devi',     village:'Narwana',    lat:29.61, lng:76.12,    crop:'wheat',   qtyQtl:20, harvestDate: daysFromToday(3), inputNeed:{key:'dap',qty:20,unit:'bag'} },
  { id:'f35',name:'Mahender',       village:'Dhamtan',    lat:29.58, lng:76.09,    crop:'tomato',  qtyQtl:18, harvestDate: daysFromToday(1), inputNeed:{key:'urea',qty:30,unit:'bag'} },
  { id:'f36',name:'Santosh',        village:'Dhamtan',    lat:29.59, lng:76.10,    crop:'tomato',  qtyQtl:14, harvestDate: daysFromToday(2), inputNeed:{key:'urea',qty:25,unit:'bag'} },

  // Assandh (29.52, 76.60) — within 10 km of Assandh
  { id:'f37',name:'Gurbachan',      village:'Assandh',    lat:29.52, lng:76.60,    crop:'wheat',   qtyQtl:30, harvestDate: daysFromToday(2), inputNeed:{key:'dap',qty:40,unit:'bag'} },
  { id:'f38',name:'Manjeet Kaur',   village:'Assandh',    lat:29.53, lng:76.61,    crop:'wheat',   qtyQtl:22, harvestDate: daysFromToday(3), inputNeed:{key:'dap',qty:20,unit:'bag'} },
  { id:'f39',name:'Raghbir',        village:'Salwan',     lat:29.50, lng:76.58,    crop:'onion',   qtyQtl:25, harvestDate: daysFromToday(4), inputNeed:{key:'seed_wheat',qty:30,unit:'bag'} },
  { id:'f40',name:'Sukhdev',        village:'Salwan',     lat:29.51, lng:76.59,    crop:'onion',   qtyQtl:18, harvestDate: daysFromToday(4), inputNeed:{key:'seed_wheat',qty:25,unit:'bag'} },
]
