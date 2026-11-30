import { describe, it, expect, beforeEach } from 'vitest'
import { parseIntent } from '../parseIntent'

/** Fixed base date: a Monday, so "agle mangalwar" = next Tuesday */
const BASE_DATE = new Date('2024-11-25T00:00:00') // Monday

describe('NLU parseIntent — Section 7.2 required test cases', () => {

  it('TC1 — Self-correction: 15→18 quintal, wheat, next Tuesday, Jind, post', () => {
    const r = parseIntent(
      '15 quintal... nahi 18 quintal gehu hai, agle mangalwar Jind mandi le jaana hai',
      BASE_DATE
    )
    expect(r.crop?.value).toBe('wheat')
    expect(r.quantity?.value).toBe(18)
    expect(r.unit?.value).toBe('quintal')
    // Next Tuesday from Monday 25 Nov = Tue 26 Nov
    expect(r.date?.value).toBe('2024-11-26')
    expect(r.mandi?.value).toBe('Jind')
    expect(r.intent.value).toBe('post')
  })

  it('TC2 — Search: tomato price, Karnal, tomorrow', () => {
    const r = parseIntent(
      'kal Karnal mein tamatar ka kya bhav hai',
      BASE_DATE
    )
    expect(r.intent.value).toBe('search')
    expect(r.crop?.value).toBe('tomato')
    expect(r.mandi?.value).toBe('Karnal')
    // kal = tomorrow = Tue 26 Nov
    expect(r.date?.value).toBe('2024-11-26')
  })

  it('TC3 — 50 bori DAP, day-after-tomorrow, Raj Nagar', () => {
    const r = parseIntent(
      'mujhe 50 bori DAP chahiye parso tak Raj Nagar',
      BASE_DATE
    )
    expect(r.crop?.value).toBe('dap')
    expect(r.quantity?.value).toBe(50)
    expect(r.unit?.value).toBe('bori')
    // parso = day-after-tomorrow = Wed 27 Nov
    expect(r.date?.value).toBe('2024-11-27')
    expect(r.mandi?.value).toBe('Raj Nagar')
    expect(r.intent.value).toBe('post')
  })

  it('TC4 — 2 tempo, Azadpur, next Friday', () => {
    const r = parseIntent(
      'do tempo chahiye Azadpur ke liye shukrawar ko',
      BASE_DATE
    )
    expect(r.quantity?.value).toBe(2)
    expect(r.unit?.value).toBe('tempo')
    expect(r.mandi?.value).toBe('Azadpur')
    // shukrawar (Friday) from Monday: nearest = Fri 29 Nov
    expect(r.date?.value).toBe('2024-11-29')
  })

  it('TC5 — Self-correction: onion 40→60 peti, today, Azadpur', () => {
    const r = parseIntent(
      'pyaz 40 peti... matlab 60 peti, aaj Azadpur',
      BASE_DATE
    )
    expect(r.crop?.value).toBe('onion')
    expect(r.quantity?.value).toBe(60)
    expect(r.unit?.value).toBe('peti')
    expect(r.date?.value).toBe('2024-11-25') // aaj = today
    expect(r.mandi?.value).toBe('Azadpur')
  })

  it('TC6 — Hindi fraction: sawa sau quintal mustard = 125 Quintals', () => {
    const r = parseIntent('sawa sau quintal sarson', BASE_DATE)
    expect(r.crop?.value).toBe('mustard')
    expect(r.quantity?.value).toBe(125)
    expect(r.unit?.value).toBe('quintal')
  })

  it('TC7 — Fraction: dedh quintal wheat seed = 1.5 Quintals', () => {
    const r = parseIntent('dedh quintal beej gehu ka', BASE_DATE)
    expect(r.quantity?.value).toBe(1.5)
    expect(r.unit?.value).toBe('quintal')
    // Should match wheat or seed_wheat
    expect(['wheat','seed_wheat']).toContain(r.crop?.value)
  })

  it('TC8 — Search: wheat rate in Jind', () => {
    const r = parseIntent('Jind mein gehu ka rate batao', BASE_DATE)
    expect(r.intent.value).toBe('search')
    expect(r.crop?.value).toBe('wheat')
    expect(r.mandi?.value).toBe('Jind')
  })

})

describe('NLU helper: dates', () => {
  it('resolves "agle mangalwar" strictly after Monday base', () => {
    const r = parseIntent('agle mangalwar', BASE_DATE)
    expect(r.date?.value).toBe('2024-11-26')
  })

  it('resolves "shukrawar" to nearest upcoming Friday', () => {
    const r = parseIntent('shukrawar ko', BASE_DATE)
    expect(r.date?.value).toBe('2024-11-29')
  })
})
