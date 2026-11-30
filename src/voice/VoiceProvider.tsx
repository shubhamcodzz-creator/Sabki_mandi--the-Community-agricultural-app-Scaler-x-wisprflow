import React, { createContext, useContext, useCallback, useRef, useState } from 'react'
import type { SpeechEngine, VoiceState } from './types'
import { createWisprAdapter } from './wisprAdapter'
import { BrowserSpeechEngine } from './browserSpeech'
import { WISPR_VOCAB_CONTEXT } from '../nlu/dictionary'

interface VoiceContextValue {
  state: VoiceState
  partial: string
  final: string
  level: number
  engineName: 'wispr' | 'browser' | 'text' | null
  startListening: () => Promise<void>
  stopListening: () => Promise<void>
  reset: () => void
}

const VoiceCtx = createContext<VoiceContextValue | null>(null)

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState]       = useState<VoiceState>('idle')
  const [partial, setPartial]   = useState('')
  const [final, setFinal]       = useState('')
  const [level, setLevel]       = useState(0)
  const [engineName, setEngineName] = useState<VoiceContextValue['engineName']>(null)
  const engineRef = useRef<SpeechEngine | null>(null)

  const buildEngine = useCallback(async (): Promise<SpeechEngine> => {
    // Priority 1: Wispr Flow (if env vars set)
    const wispr = createWisprAdapter()
    if (wispr) {
      try {
        wispr.onPartial(t => setPartial(t))
        wispr.onFinal(t => { setFinal(t); setState('confirming') })
        wispr.onLevel(n => setLevel(n))
        wispr.onError(() => {/* fall through */})
        await wispr.start({ lang: 'hi-IN', context: WISPR_VOCAB_CONTEXT })
        setEngineName('wispr')
        return wispr
      } catch {
        /* fall through to browser */
      }
    }

    // Priority 2: Web Speech API
    if (BrowserSpeechEngine.isSupported()) {
      const browser = new BrowserSpeechEngine()
      browser.onPartial(t => setPartial(t))
      browser.onFinal(t => { setFinal(t); setState('confirming') })
      browser.onLevel(n => setLevel(n))
      browser.onError(e => {
        console.warn('[VoiceProvider] browser speech error:', e)
        setState('error')
      })
      await browser.start({ lang: 'hi-IN', context: [] })
      setEngineName('browser')
      return browser
    }

    // Priority 3: text fallback — UI handles rendering the text box
    setEngineName('text')
    throw new Error('no-engine') // signal to UI
  }, [])

  const startListening = useCallback(async () => {
    if (state === 'listening') return
    setState('listening')
    setPartial(''); setFinal(''); setLevel(0)
    try {
      const engine = await buildEngine()
      engineRef.current = engine
    } catch (e: any) {
      if (e?.message !== 'no-engine') setState('error')
      // text fallback: state stays 'listening', UI shows textarea
    }
  }, [state, buildEngine])

  const stopListening = useCallback(async () => {
    await engineRef.current?.stop()
    engineRef.current = null
    if (state === 'listening') setState(final ? 'confirming' : 'idle')
  }, [state, final])

  const reset = useCallback(() => {
    engineRef.current?.stop().catch(() => {})
    engineRef.current = null
    setState('idle'); setPartial(''); setFinal(''); setLevel(0)
  }, [])

  return (
    <VoiceCtx.Provider value={{ state, partial, final, level, engineName, startListening, stopListening, reset }}>
      {children}
    </VoiceCtx.Provider>
  )
}

export function useVoice() {
  const ctx = useContext(VoiceCtx)
  if (!ctx) throw new Error('useVoice must be inside VoiceProvider')
  return ctx
}
