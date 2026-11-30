/**
 * SpeechEngine interface — all voice backends implement this.
 * Keep this interface stable; swap adapters without touching UI.
 */
export interface SpeechEngine {
  name: 'wispr' | 'browser' | 'text'
  start(opts: { lang: 'hi-IN' | 'en-IN' | 'hinglish'; context: string[] }): Promise<void>
  stop(): Promise<void>
  onPartial(cb: (text: string) => void): void   // live interim words
  onFinal(cb: (text: string) => void): void     // cleaned final text
  onLevel(cb: (rms: number) => void): void      // 0..1 audio level
  onError(cb: (e: Error) => void): void
}

export type VoiceState = 'idle' | 'listening' | 'processing' | 'confirming' | 'error'
