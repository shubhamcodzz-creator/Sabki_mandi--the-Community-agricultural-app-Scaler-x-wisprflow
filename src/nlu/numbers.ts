/**
 * Hindi number words → decimal digits
 * Covers: ek–sau (1–100), dedh (1.5), dhai (2.5),
 * sawa N (N + 0.25), paune N (N – 0.25), Devanagari digits ०–९
 */

const DEVANAGARI_MAP: Record<string, string> = {
  '०':'0','१':'1','२':'2','३':'3','४':'4',
  '५':'5','६':'6','७':'7','८':'8','९':'9',
}

/** Map Devanagari digits to ASCII in a string */
export function devanagariToAscii(text: string): string {
  return text.replace(/[०-९]/g, d => DEVANAGARI_MAP[d] ?? d)
}

const ONES: Record<string, number> = {
  ek:1, do:2, teen:3, char:4, paanch:5, chhe:6, saat:7, aath:8, nau:9, das:10,
  gyarah:11, barah:12, terah:13, chaudah:14, pandrah:15, solah:16, satrah:17,
  atharah:18, unnis:19, bees:20, ikkis:21, bais:22, teis:23, chaubis:24,
  pachis:25, chhabbis:26, sattais:27, atthais:28, untis:29, tees:30,
  ikattis:31, battis:32, taintis:33, chauntis:34, paintis:35, chhattis:36,
  saintis:37, artis:38, untalis:39, chalis:40, ikatalis:41, bayalis:42,
  tentalis:43, chavalis:44, paintalis:45, chhealis:46, saintalis:47,
  artalis:48, unchas:49, pachas:50, ikyanve:51, bavann:52, tirpan:53,
  chauvan:54, pachpan:55, chhappan:56, sattavan:57, athavan:58, unsath:59,
  saath:60, iksath:61, barsath:62, tirsath:63, chausath:64, pansath:65,
  chhiyasath:66, sarsath:67, arsath:68, unsattar:69, sattar:70,
  ikhattar:71, bahattar:72, tihattar:73, chauhattar:74, pachattar:75,
  chhihattar:76, sathattar:77, athattar:78, unasi:79, assi:80,
  ikyasi:81, bayasi:82, tirasi:83, chaurasi:84, pachasi:85,
  chhiasi:86, satasi:87, athasi:88, navasi:89, navbe:90,
  ikyannave:91, bayannave:92, tirannave:93, chaurannave:94, pachannave:95,
  chhiyannave:96, satannave:97, athannave:98, ninyannave:99, sau:100,
  ek_sau:100, do_sau:200, teen_sau:300, char_sau:400,
  // Devanagari
  एक:1, दो:2, तीन:3, चार:4, पाँच:5, पांच:5, छह:6, सात:7, आठ:8, नौ:9, दस:10,
  बीस:20, तीस:30, चालीस:40, पचास:50, साठ:60, सत्तर:70, अस्सी:80, नब्बे:90, सौ:100,
}

/** Modifiers: dedh = 1.5, dhai = 2.5, sawa = N+0.25, paune = N-0.25 */
const SPECIAL: Record<string, number> = {
  dedh: 1.5, डेढ़: 1.5, dedhh: 1.5,
  dhai: 2.5, ढाई: 2.5,
}

/**
 * Try to parse the first number-like token(s) in `tokens`.
 * Returns { value: number, consumed: number } or null.
 */
export function parseNumber(tokens: string[]): { value: number; consumed: number } | null {
  if (tokens.length === 0) return null
  const t0 = tokens[0].toLowerCase()

  // Special fractions
  if (SPECIAL[t0] !== undefined) return { value: SPECIAL[t0], consumed: 1 }

  // Devanagari/ASCII digits
  const ascii = devanagariToAscii(t0)
  const num = parseFloat(ascii)
  if (!isNaN(num)) return { value: num, consumed: 1 }

  // "sawa sau" / "सवा सौ" = 125 (must check before generic "sawa N")
  if ((t0 === 'sawa' || t0 === 'सवा') && (tokens[1]?.toLowerCase() === 'sau' || tokens[1] === 'सौ')) {
    return { value: 125, consumed: 2 }
  }
  // "sawa N" = N + 0.25
  if ((t0 === 'sawa' || t0 === 'सवा') && tokens[1]) {
    const inner = parseNumber(tokens.slice(1))
    if (inner) return { value: inner.value + 0.25, consumed: 1 + inner.consumed }
  }
  // "paune N" = N - 0.25
  if ((t0 === 'paune' || t0 === 'pone' || t0 === 'पौने') && tokens[1]) {
    const inner = parseNumber(tokens.slice(1))
    if (inner) return { value: inner.value - 0.25, consumed: 1 + inner.consumed }
  }
  // Hindi word number
  if (ONES[t0] !== undefined) return { value: ONES[t0], consumed: 1 }

  return null
}
