/**
 * Browser Speech API engine (hi-IN → en-IN fallback)
 * Wraps webkitSpeechRecognition / SpeechRecognition.
 */
import type { SpeechEngine } from './types'

type SR = new () => any

export class BrowserSpeechEngine implements SpeechEngine {
  readonly name = 'browser' as const
  private _partial?: (t: string) => void
  private _final?: (t: string) => void
  private _level?: (n: number) => void
  private _error?: (e: Error) => void
  private _rec: any = null
  private _lang = 'hi-IN'

  onPartial(cb: (t: string) => void) { this._partial = cb }
  onFinal(cb: (t: string) => void)   { this._final = cb }
  onLevel(cb: (n: number) => void)   { this._level = cb }
  onError(cb: (e: Error) => void)    { this._error = cb }

  static isSupported(): boolean {
    return !!((window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition)
  }

  async start(opts: { lang: string; context?: string[] }): Promise<void> {
    if (!BrowserSpeechEngine.isSupported()) {
      throw new Error('Web Speech API not supported in this browser.')
    }
    this._lang = opts.lang === 'en-IN' ? 'en-IN' : 'hi-IN'
    const SR: SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
    this._rec = new SR()
    this._rec.lang = this._lang
    this._rec.interimResults = true
    this._rec.continuous = true
    this._rec.maxAlternatives = 1

    this._rec.onresult = (event: any) => {
      let interim = '', final = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) final += t
        else interim += t
      }
      if (interim) this._partial?.(interim)
      if (final)   this._final?.(final)
    }

    this._rec.onerror = (ev: any) => {
      // Retry with en-IN on language error
      if (ev.error === 'language-not-supported' && this._lang === 'hi-IN') {
        this._rec?.stop()
        this.start({ lang: 'en-IN' })
        return
      }
      this._error?.(new Error(`Speech recognition error: ${ev.error}`))
    }

    // Simulate level meter (browser doesn't expose RMS easily without AudioContext)
    const levelInterval = setInterval(() => {
      this._level?.(0.3 + Math.random() * 0.6)
    }, 100)
    this._rec.onend = () => clearInterval(levelInterval)

    this._rec.start()
  }

  async stop(): Promise<void> {
    this._rec?.stop()
    this._rec = null
  }
}
