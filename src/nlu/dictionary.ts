/* =====================================================
   Custom Agri-Dictionary
   Used for: Wispr vocab context + local NLU normalisation
   ===================================================== */

export type CropKey = keyof typeof CROPS
export type InputKey = keyof typeof INPUTS

export const CROPS: Record<string, string[]> = {
  wheat:     ['gehu','gehun','गेहूं','गेहूँ','wheat','kanak','कणक','gehu','gehoon'],
  tomato:    ['tamatar','टमाटर','tomato','tamaatar'],
  onion:     ['pyaz','pyaaz','प्याज','onion','kanda','kandha'],
  paddy:     ['dhan','धान','paddy','chawal','चावल'],
  mustard:   ['sarson','सरसों','mustard','sarason','राया'],
  potato:    ['aalu','aloo','आलू','potato','alloo'],
  sugarcane: ['ganna','गन्ना','cane','गना'],
  bajra:     ['bajra','बाजरा','pearl millet'],
  maize:     ['makka','मक्का','corn','maize','bhutta','bhuta'],
  cotton:    ['kapas','कपास','cotton','narma'],
}

export const INPUTS: Record<string, string[]> = {
  urea:         ['urea','यूरिया','urea 45','chabeel'],
  dap:          ['dap','डीएपी','di ammonium','diammonium','dap 50'],
  potash:       ['potash','mop','पोटाश','mop 50','sde'],
  seed_wheat:   ['gehu beej','गेहूं बीज','wheat seed','HD-2967','HD-3086','PBW-343','PBW-550','gehu ka beej','anaj beej'],
  seed_generic: ['beej','बीज','seed','seeds'],
  pesticide:    ['dawai','दवाई','spray','keetnashak','keetnaashak','insecticide'],
}

export const UNITS: Record<string, string[]> = {
  quintal: ['quintal','kwintal','क्विंटल','qtl','क्वि','kwintal'],
  bori:    ['bori','बोरी','bag','bags','thaila','thela'],
  peti:    ['peti','पेटी','crate','box','crates'],
  kg:      ['kg','kilo','किलो','kilogram','किलोग्राम'],
  tempo:   ['tempo','टेम्पो','gadi','गाड़ी','vehicle','gaadi','tractor'],
  truck:   ['truck','ट्रक','canter','407','pickup','lorry'],
  trip:    ['trip','फेरा','chakkar','pher'],
}

export const MANDIS: Array<{ name: string; aliases: string[] }> = [
  { name: 'Jind',     aliases: ['jind','जींद','jind anaj','jind mandi','jind sabzi'] },
  { name: 'Karnal',   aliases: ['karnal','करनाल','karnal mandi','karnal anaj'] },
  { name: 'Azadpur', aliases: ['azadpur','आज़ादपुर','azadpur delhi','delhi mandi','delhi'] },
  { name: 'Narwana',  aliases: ['narwana','नरवाना','narwana mandi'] },
  { name: 'Safidon',  aliases: ['safidon','सफीदों','safidoon'] },
  { name: 'Panipat',  aliases: ['panipat','पानीपत','panipat mandi'] },
  { name: 'Kaithal',  aliases: ['kaithal','कैथल','kaithal mandi'] },
  { name: 'Sonipat',  aliases: ['sonipat','सोनीपत','sonipath'] },
  { name: 'Raj Nagar',aliases: ['raj nagar','राज नगर','rajnagar'] },
  { name: 'Assandh',  aliases: ['assandh','असंध','asandh'] },
]

export const WEEKDAYS: Record<string, number> = {
  somvar:0, somvaar:0, सोमवार:0,
  mangalwar:1, mangalvaar:1, मंगलवार:1,
  budhwar:2, budhvaar:2, बुधवार:2,
  guruwar:3, guruvaar:3, गुरुवार:3,
  shukrawar:4, shukravaar:4, शुक्रवार:4,
  shaniwar:5, shanivaar:5, शनिवार:5,
  ravivar:6, ravivaar:6, रविवार:6,
  // English
  monday:0, tuesday:1, wednesday:2, thursday:3, friday:4, saturday:5, sunday:6,
}

export const RELATIVE_DAYS: Record<string, number> = {
  aaj:0, आज:0, today:0,
  kal:1, कल:1, tomorrow:1,
  parso:2, परसों:2, parson:2,
}

export const SELF_CORRECT_MARKERS = [
  'nahi','nahin','नहीं','matlab','मतलब','sorry','अरे','ruko','रुको',
  'no wait','i mean','actually','correction','galti','मतलब था',
]

export const INTENT_POST = [
  'bechna','बेचना','le jaana','ले जाना','chahiye','चाहिए','book','laga do',
  'lagwana','hai bechne','bhejo','de do','order','manga','mangwana','mangwani',
]
export const INTENT_SEARCH = [
  'bhav','भाव','rate','kitne ka','कितने का','price','kya chal raha','kya chal',
  'batao','बताओ','kya hai','क्या है','kya rate','show','dikhao','दिखाओ',
]

/** Flat vocabulary list to send to Wispr as context */
export const WISPR_VOCAB_CONTEXT: string[] = [
  ...Object.values(CROPS).flat(),
  ...Object.values(INPUTS).flat(),
  ...Object.values(UNITS).flat(),
  ...MANDIS.flatMap(m => [m.name, ...m.aliases]),
  'quintal','क्विंटल','mandi','मंडी','kisan','किसान','fasal','फसल',
  'bhav','भाव','tempo','ट्रक','urea','dap','gehu','sarson',
]
