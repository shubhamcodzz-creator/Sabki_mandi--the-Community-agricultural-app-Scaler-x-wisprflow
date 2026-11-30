import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useVoice } from '../../voice/VoiceProvider'
import { useStore } from '../../store'
import { parseIntent, type ParsedIntent } from '../../nlu/parseIntent'
import { Parchi } from '../../components/Parchi'
import { BigButton } from '../../components/BigButton'
import { IconMic, IconCheck, IconVolume } from '../../components/Icons'
import './QuickPostModal.css'

const SAMPLE_PHRASES = [
  '15 quintal... nahi 18 quintal gehu hai, agle mangalwar Jind mandi le jaana hai',
  'kal Karnal mein tamatar ka kya bhav hai',
  'mujhe 50 bori DAP chahiye parso tak Raj Nagar',
]

export function QuickPostModal() {
  const navigate = useNavigate()
  const { quickPostOpen, closeQuickPost, addUserPost, setFeedTab } = useStore()
  const { state, partial, final, level, engineName, startListening, stopListening, reset } = useVoice()

  const [manualText, setManualText] = useState('')
  const [parsed, setParsed] = useState<ParsedIntent | null>(null)
  const [qtyOverride, setQtyOverride] = useState<number | null>(null)
  const [intentOverride, setIntentOverride] = useState<'post' | 'search' | null>(null)

  useEffect(() => {
    const text = final || manualText
    if (text.trim().length > 2) {
      const p = parseIntent(text)
      setParsed(p)
      setQtyOverride(p.quantity?.value ?? null)
      setIntentOverride(p.intent.value === 'search' ? 'search' : 'post')
    }
  }, [final, manualText])

  if (!quickPostOpen) return null

  const handleClose = () => {
    reset()
    setManualText('')
    setParsed(null)
    setQtyOverride(null)
    setIntentOverride(null)
    closeQuickPost()
  }

  const handleSample = (phrase: string) => {
    stopListening()
    setManualText(phrase)
  }

  const handleReadAloud = () => {
    if (!parsed || !('speechSynthesis' in window)) return
    const text = `${parsed.cropDisplay?.value ?? 'फसल'}, ${qtyOverride ?? parsed.quantity?.value ?? ''} ${parsed.unit?.value ?? ''}, ${parsed.mandi?.value ?? ''}`
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'hi-IN'
    window.speechSynthesis.speak(u)
  }

  const handlePublish = () => {
    if (!parsed) return
    if ('vibrate' in navigator) navigator.vibrate(20)
    const activeIntent = intentOverride ?? (parsed.intent.value === 'search' ? 'search' : 'post')
    if (activeIntent === 'search') {
      setFeedTab('rates')
      handleClose()
      navigate('/')
      return
    }
    const finalParsed: ParsedIntent = {
      ...parsed,
      intent: { value: 'post', confidence: 1 },
      quantity: qtyOverride !== null ? { value: qtyOverride, confidence: 1 } : parsed.quantity,
    }
    addUserPost(finalParsed)
    handleClose()
  }

  const activeIntent = intentOverride ?? (parsed?.intent.value === 'search' ? 'search' : 'post')
  const qtyStep = parsed?.unit?.value === 'bori' ? 5 : 1
  const currentQty = qtyOverride ?? parsed?.quantity?.value ?? 10

  const engineLabel =
    engineName === 'wispr'
      ? 'Wispr Flow'
      : engineName === 'browser'
      ? 'Browser Voice'
      : 'Demo Text'

  return (
    <div className="qp-backdrop" role="dialog" aria-modal="true" aria-label="बोलो · Quick Post">
      <div className="qp-sheet torn-top">
        <div className="qp-header">
          <div>
            <h2 className="font-display text-lg" style={{ color: 'var(--green-900)' }}>
              बोलो · Speak to Sabki Mandi
            </h2>
            <p className="text-xs text-soft">बोलिए: &quot;18 क्विंटल गेहूं, अगले मंगलवार जींद मंडी&quot;</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleClose}
          >
            बंद · Close
          </button>
        </div>

        {/* Listening level bars */}
        <div className="qp-level-bars" aria-hidden="true">
          {[0.4, 0.7, 1, 0.8, 0.9, 0.6, 0.5].map((mult, idx) => {
            const h = state === 'listening' ? Math.max(8, Math.round(40 * mult * (level || 0.4))) : 8
            return <div key={idx} className="qp-bar" style={{ height: `${h}px` }} />
          })}
        </div>

        {/* Live partial or manual text */}
        <div className="qp-live-text">
          {partial || final || manualText || (
            <span style={{ color: 'var(--ink-soft)', fontWeight: 600, fontSize: '16px' }}>
              {state === 'listening' ? 'सुन रहे हैं... बोलिए' : 'नीचे बोलें या लिखें'}
            </span>
          )}
        </div>

        {/* Mic control */}
        <div className="flex gap-2">
          <BigButton
            variant={state === 'listening' ? 'chilli' : 'mustard'}
            size="md"
            hi={state === 'listening' ? 'रोकें · Stop' : 'फिर बोलें · Speak'}
            icon={<IconMic size={20} />}
            onClick={() => (state === 'listening' ? stopListening() : startListening())}
          />
        </div>

        {/* Text fallback */}
        <div>
          <label htmlFor="qp-fallback-input" className="text-xs fw-800 text-soft">
            बोलने की जगह यहाँ लिखें · Type instead
          </label>
          <input
            id="qp-fallback-input"
            type="text"
            value={manualText}
            onChange={e => setManualText(e.target.value)}
            placeholder="उदाहरण: 18 quintal gehu Jind mandi..."
            style={{
              width: '100%',
              marginTop: '4px',
              padding: '10px 12px',
              border: 'var(--border)',
              borderRadius: 'var(--radius)',
              background: 'var(--white)',
              fontSize: '16px',
            }}
          />
        </div>

        {/* Raw vs Cleaned comparison */}
        {parsed && (
          <div className="qp-cleaned-box">
            <div className="text-xs text-soft">
              Raw: <span className="strikethrough">{parsed.raw}</span>
            </div>
            <div className="fw-800 mt-1">
              समझा गया · Cleaned:{' '}
              <span style={{ borderBottom: '3px solid var(--mustard-500)' }}>{parsed.cleaned}</span>
            </div>
          </div>
        )}

        {/* Confirmation Parchi */}
        {parsed && (
          <Parchi serial="NEW" tag="पर्ची जाँचें · Confirm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs fw-800 text-soft">4 मुख्य बातें · Key Fields</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleReadAloud}
                style={{ height: '36px' }}
              >
                <IconVolume size={16} />
                <span>पढ़कर सुनाओ</span>
              </button>
            </div>

            <div className="qp-slot-row">
              <div>
                <div className="text-xs text-soft">फसल / सामान · Crop/Item</div>
                <div className="fw-800 text-base">
                  {parsed.cropDisplay?.value ?? 'अज्ञात · Unknown'}
                </div>
              </div>
              {(!parsed.crop || parsed.crop.confidence < 0.6) && (
                <span className="parchi-tag" style={{ background: 'var(--mustard-500)' }}>
                  जाँचें · Check
                </span>
              )}
            </div>

            <div className="qp-slot-row">
              <div>
                <div className="text-xs text-soft">मात्रा · Quantity</div>
                <div className="fw-800 text-base font-mono">
                  {currentQty} {parsed.unit?.value ?? 'quintal'}
                </div>
              </div>
              <div className="qp-stepper">
                <button
                  type="button"
                  className="qp-step-btn"
                  aria-label="मात्रा घटाएं"
                  onClick={() => setQtyOverride(Math.max(1, currentQty - qtyStep))}
                >
                  −
                </button>
                <button
                  type="button"
                  className="qp-step-btn"
                  aria-label="मात्रा बढ़ाएं"
                  onClick={() => setQtyOverride(currentQty + qtyStep)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="qp-slot-row">
              <div>
                <div className="text-xs text-soft">तारीख · Target Date</div>
                <div className="fw-800 text-base">
                  {parsed.dateDisplay?.value ?? 'आज · Today'}
                </div>
              </div>
              {!parsed.date && (
                <span className="parchi-tag" style={{ background: 'var(--mustard-500)' }}>
                  जाँचें · Check
                </span>
              )}
            </div>

            <div className="qp-slot-row">
              <div>
                <div className="text-xs text-soft">जगह / मंडी · Location</div>
                <div className="fw-800 text-base">{parsed.mandi?.value ?? 'Jind'}</div>
              </div>
              {!parsed.mandi && (
                <span className="parchi-tag" style={{ background: 'var(--mustard-500)' }}>
                  जाँचें · Check
                </span>
              )}
            </div>
          </Parchi>
        )}

        {/* Intent Toggle */}
        {parsed && (
          <div className="qp-intent-grid">
            <button
              type="button"
              className={`qp-intent-card ${activeIntent === 'post' ? 'active' : ''}`}
              onClick={() => setIntentOverride('post')}
            >
              <div>बेचना / माँग</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Post to Feed</div>
            </button>
            <button
              type="button"
              className={`qp-intent-card ${activeIntent === 'search' ? 'active' : ''}`}
              onClick={() => setIntentOverride('search')}
            >
              <div>भाव देखो</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Search Rates</div>
            </button>
          </div>
        )}

        {/* Primary Publish Button */}
        {parsed && (
          <BigButton
            variant="primary"
            size="lg"
            hi={activeIntent === 'search' ? 'भाव दिखाओ' : 'ठीक है, डाल दो'}
            en={activeIntent === 'search' ? 'Show Prices' : 'Publish'}
            icon={<IconCheck size={22} />}
            onClick={handlePublish}
          />
        )}

        {/* Sample chips */}
        <div className="qp-chip-list">
          <div className="text-xs fw-800 text-soft">नमूना वाक्य दबाएं · Tap sample phrase:</div>
          {SAMPLE_PHRASES.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className="qp-sample-chip"
              onClick={() => handleSample(p)}
            >
              &ldquo;{p}&rdquo;
            </button>
          ))}
        </div>

        <div className="flex justify-between items-center mt-2">
          <span className="text-xs text-soft">बोलो Voice Engine:</span>
          <span className="qp-engine-badge">{engineLabel}</span>
        </div>
      </div>
    </div>
  )
}
