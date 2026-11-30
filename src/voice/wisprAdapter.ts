/**
 * Wispr Flow streaming adapter — TYPED STUB
 *
 * ⚠️ Per spec: "Do not invent endpoints. Read Wispr Flow's current developer
 * docs before coding wisprAdapter.ts."
 *
 * This is a fully typed stub that satisfies the SpeechEngine interface.
 * It logs a clear warning and throws an error on start() so the
 * VoiceProvider falls through to the browser engine.
 *
 * To activate: set VITE_WISPR_API_KEY and VITE_WISPR_WS_URL in .env,
 * then replace the stub body below with the real Wispr protocol
 * (WebSocket connection, auth header, 16kHz PCM streaming) once
 * official docs have been consulted.
 */

import type { SpeechEngine } from './types'
import { WISPR_VOCAB_CONTEXT } from '../nlu/dictionary'

const WISPR_API_KEY = import.meta.env.VITE_WISPR_API_KEY as string | undefined
const WISPR_WS_URL  = import.meta.env.VITE_WISPR_WS_URL  as string | undefined

class WisprAdapter implements SpeechEngine {
  readonly name = 'wispr' as const
  private _partial?: (t: string) => void
  private _final?: (t: string) => void
  private _level?: (n: number) => void
  private _error?: (e: Error) => void
  private _ws: WebSocket | null = null
  private _stream: MediaStream | null = null
  private _ctx: AudioContext | null = null

  onPartial(cb: (t: string) => void) { this._partial = cb }
  onFinal(cb: (t: string) => void)   { this._final = cb }
  onLevel(cb: (n: number) => void)   { this._level = cb }
  onError(cb: (e: Error) => void)    { this._error = cb }

  async start(opts: { lang: string; context: string[] }): Promise<void> {
    if (!WISPR_API_KEY || !WISPR_WS_URL) {
      const err = new Error(
        '[WisprAdapter] VITE_WISPR_API_KEY / VITE_WISPR_WS_URL not set. ' +
        'Falling through to browser speech engine. ' +
        'Consult official Wispr Flow docs to activate this adapter.'
      )
      console.warn(err.message)
      this._error?.(err)
      throw err
    }

    // === REAL IMPLEMENTATION PLACEHOLDER ===
    // 1. Open WebSocket to WISPR_WS_URL with Authorization header (token or key)
    // 2. Negotiate: send JSON config {lang, vocab: context, sampleRate: 16000}
    // 3. getUserMedia → AudioWorklet (pcm16k.worklet.ts) → chunk Int16Array
    // 4. Send chunks as binary frames to WS
    // 5. Receive {type:'partial'|'final', text:string, rms?:number} JSON messages
    // 6. Call this._partial / this._final / this._level as appropriate
    // ========================================
    console.warn('[WisprAdapter] Real implementation pending docs review.')
    throw new Error('Wispr adapter not yet implemented')
  }

  async stop(): Promise<void> {
    this._ws?.close()
    this._stream?.getTracks().forEach(t => t.stop())
    this._ctx?.close()
    this._ws = null
    this._stream = null
    this._ctx = null
  }
}

/** Returns a WisprAdapter only when env vars are present */
export function createWisprAdapter(): SpeechEngine | null {
  if (!WISPR_API_KEY || !WISPR_WS_URL) return null
  return new WisprAdapter()
}

/** Vocab context to send to Wispr */
export { WISPR_VOCAB_CONTEXT }
