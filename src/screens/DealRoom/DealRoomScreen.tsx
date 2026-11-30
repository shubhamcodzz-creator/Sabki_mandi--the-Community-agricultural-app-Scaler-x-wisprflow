import { useState, useRef } from 'react'
import { useStore } from '../../store'
import { useVoice } from '../../voice/VoiceProvider'
import {
  SAMPLE_TRANSCRIPT,
  extractDealFromTranscript,
  type VerifiedDeal,
} from '../../logic/dealExtract'
import { Parchi } from '../../components/Parchi'
import { StampBadge } from '../../components/StampBadge'
import { TruckBorder } from '../../components/TruckBorder'
import { BigButton } from '../../components/BigButton'
import { IconMic, IconShare, IconCheck, IconVolume } from '../../components/Icons'
import './DealRoomScreen.css'

export function DealRoomScreen() {
  const { deals, addDeal } = useStore()
  const { state: voiceState, startListening, stopListening, final } = useVoice()
  const [transcript, setTranscript] = useState(SAMPLE_TRANSCRIPT)
  const [deal, setDeal] = useState<VerifiedDeal>(() => extractDealFromTranscript(SAMPLE_TRANSCRIPT))
  const [activeTs, setActiveTs] = useState<string | null>(null)
  const [savedMsg, setSavedMsg] = useState('')
  const lineRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const handleExtract = (src = transcript) => {
    const extracted = extractDealFromTranscript(src)
    setDeal(extracted)
    setSavedMsg('')
  }

  const handleLoadSample = () => {
    setTranscript(SAMPLE_TRANSCRIPT)
    handleExtract(SAMPLE_TRANSCRIPT)
  }

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    const demoNote = `[Demo Audio Note Transcription]\n${SAMPLE_TRANSCRIPT}`
    setTranscript(demoNote)
    handleExtract(SAMPLE_TRANSCRIPT)
  }

  const handleRecordToggle = () => {
    if (voiceState === 'listening') {
      stopListening()
      if (final) {
        const line = `[00:10] आप (Farmer): ${final}`
        const updated = `${transcript}\n${line}`
        setTranscript(updated)
        handleExtract(updated)
      }
    } else {
      startListening()
    }
  }

  const scrollToTimestamp = (t: string) => {
    setActiveTs(t)
    lineRefs.current[t]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const buildPlainReceipt = () =>
    `सबकी मंडी · Verified Deal Receipt (${deal.id})\n` +
    `सेवा/माल: ${deal.route_or_item}\n` +
    `तय दर: ₹${deal.agreedRate.amount}/${deal.agreedRate.per}\n` +
    `लॉक मात्रा: ${deal.lockedUnits.count} ${deal.lockedUnits.unit}\n` +
    `विक्रेता/गाड़ी: ${deal.vendor.name}\n` +
    `तारीख: ${deal.date}\n` +
    `मुख्य बातें:\n` +
    deal.highlights.map(h => `[${h.t}] ${h.text}`).join('\n')

  const handleShare = async () => {
    const text = buildPlainReceipt()
    if (navigator.share) {
      try {
        await navigator.share({ title: `Sabki Mandi Deal ${deal.id}`, text })
        return
      } catch {
        /* fallback */
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      setSavedMsg('रसीद कॉपी हो गई · Copied!')
    }
  }

  const handleSave = () => {
    if ('vibrate' in navigator) navigator.vibrate(20)
    addDeal(deal)
    setSavedMsg('सौदा सेव हो गया · Saved!')
  }

  const handleReadAloud = () => {
    if (!('speechSynthesis' in window)) return
    const u = new SpeechSynthesisUtterance(
      `तय दर ${deal.agreedRate.amount} रुपये प्रति ${deal.agreedRate.per}, कुल ${deal.lockedUnits.count} ${deal.lockedUnits.unit} लॉक हुए।`
    )
    u.lang = 'hi-IN'
    window.speechSynthesis.speak(u)
  }

  const unconfirmed = deal.participants.filter(p => !deal.confirmedBy.includes(p.name))
  const allConfirmed = unconfirmed.length === 0

  return (
    <div>
      <header className="deal-header no-print">
        <h1 className="font-display text-xl" style={{ color: 'var(--mustard-500)' }}>
          बातचीत और पक्की रसीद · Deal Room
        </h1>
        <p className="text-xs" style={{ color: 'var(--green-100)' }}>
          ग्रुप कॉल का पक्का हिसाब — सबके लिए पारदर्शी रिकॉर्ड
        </p>
      </header>

      <TruckBorder />

      <main className="deal-body">
        {/* Input Panel */}
        <section className="no-print">
          <Parchi serial="REC" tag="बातचीत दर्ज करें · Input">
            <div className="deal-input-grid mb-2">
              <BigButton
                variant={voiceState === 'listening' ? 'chilli' : 'mustard'}
                size="md"
                hi={voiceState === 'listening' ? 'रोकें · Stop' : 'रिकॉर्ड करो'}
                icon={<IconMic size={18} />}
                onClick={handleRecordToggle}
              />
              <label
                className="btn btn-secondary"
                style={{ cursor: 'pointer', height: '56px' }}
              >
                <span>ऑडियो नोट अपलोड</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="sr-only"
                  onChange={handleAudioUpload}
                />
              </label>
            </div>

            <label htmlFor="deal-paste" className="text-xs fw-800 text-soft">
              ट्रांसक्रिप्ट पेस्ट करो · Paste Call Transcript
            </label>
            <textarea
              id="deal-paste"
              className="deal-textarea mt-1"
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
            />

            <div className="flex gap-2 mt-2">
              <BigButton
                variant="secondary"
                size="md"
                hi="सैंपल लोड करो"
                onClick={handleLoadSample}
              />
              <BigButton
                variant="primary"
                size="md"
                hi="रसीद बनाओ"
                en="Extract"
                onClick={() => handleExtract()}
              />
            </div>
          </Parchi>
        </section>

        {/* Verified Deal Receipt Card */}
        <section>
          <Parchi serial={deal.id} tag={deal.kind === 'transport' ? 'गाड़ी सौदा · Transport' : 'खाद/बीज सौदा'}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <h2 className="font-display text-lg" style={{ color: 'var(--green-900)' }}>
                  पक्की सौदा रसीद · Verified Deal Card
                </h2>
                <div className="text-xs text-soft">{deal.route_or_item}</div>
              </div>
              {allConfirmed ? (
                <StampBadge hi="सत्यापित" en="VERIFIED" tone="blue" rotateDeg={-6} />
              ) : (
                <StampBadge
                  hi={`बाकी: ${unconfirmed.map(u => u.name).join(', ')}`}
                  en="PENDING"
                  tone="chilli"
                  rotateDeg={-4}
                />
              )}
            </div>

            {/* Agreed Rate & Locked Units */}
            <div className="deal-rate-hero">
              <div className="deal-rate-box">
                <div className="text-xs fw-800">तय दर · Agreed Rate</div>
                <div className="font-mono fw-800 text-xl">
                  ₹{deal.agreedRate.amount.toLocaleString('en-IN')}/{deal.agreedRate.per}
                </div>
              </div>
              <div className="deal-units-box">
                <div className="text-xs fw-800">कुल लॉक · Locked</div>
                <div className="font-mono fw-800 text-xl">
                  {deal.lockedUnits.count} {deal.lockedUnits.unit}
                </div>
              </div>
            </div>

            {/* Vendor & Date */}
            <div className="text-sm mb-2">
              <div>
                <strong>विक्रेता / गाड़ी · Vendor:</strong> {deal.vendor.name}
              </div>
              <div>
                <strong>तारीख व जगह · When/Where:</strong> {deal.date}
              </div>
            </div>

            {/* Participants Table */}
            <table className="deal-table">
              <thead>
                <tr>
                  <th>किसान · Farmer</th>
                  <th>गाँव · Village</th>
                  <th>हिस्सा · Units</th>
                  <th>स्थिति</th>
                </tr>
              </thead>
              <tbody>
                {deal.participants.map(p => {
                  const ok = deal.confirmedBy.includes(p.name)
                  return (
                    <tr key={p.name}>
                      <td className="fw-800">{p.name}</td>
                      <td>{p.village}</td>
                      <td className="font-mono">{p.units}</td>
                      <td className="fw-800" style={{ color: ok ? 'var(--green-700)' : 'var(--chilli)' }}>
                        {ok ? 'पक्का ✓' : 'बाकी'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {/* Key Timestamp Highlights */}
            <div className="mt-3">
              <div className="text-xs fw-800 text-soft mb-2">
                मुख्य बातें (समय के साथ) · Key Timestamp Highlights (tap to jump)
              </div>
              {deal.highlights.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  className="highlight-item"
                  onClick={() => scrollToTimestamp(h.t)}
                >
                  <span className="ts-chip">[{h.t}]</span>
                  <span className="text-sm fw-600">{h.text}</span>
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 mt-3 no-print">
              <div className="flex gap-2">
                <BigButton
                  variant="primary"
                  size="md"
                  hi="सबको भेजो"
                  en="Share"
                  icon={<IconShare size={18} />}
                  onClick={handleShare}
                />
                <BigButton
                  variant="mustard"
                  size="md"
                  hi="सेव करो"
                  en="Save"
                  icon={<IconCheck size={18} />}
                  onClick={handleSave}
                />
              </div>
              <div className="flex gap-2">
                <BigButton
                  variant="secondary"
                  size="md"
                  hi="PDF / Print"
                  onClick={() => window.print()}
                />
                <BigButton
                  variant="secondary"
                  size="md"
                  hi="पढ़कर सुनाओ"
                  icon={<IconVolume size={18} />}
                  onClick={handleReadAloud}
                />
              </div>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(buildPlainReceipt())}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-block"
              >
                WhatsApp पर भेजें · Send on WhatsApp
              </a>
              {savedMsg && (
                <div className="text-sm fw-800 text-green" style={{ textAlign: 'center' }}>
                  {savedMsg}
                </div>
              )}
            </div>
          </Parchi>
        </section>

        {/* Speaker-labelled Call Transcript */}
        <section className="no-print">
          <Parchi serial="LOG" tag="बातचीत का ब्यौरा · Call Transcript">
            {deal.rawLines.map((line, i) => (
              <div
                key={i}
                ref={el => {
                  lineRefs.current[line.t] = el
                }}
                className={`transcript-line ${activeTs === line.t ? 'active-ts' : ''}`}
              >
                <span className="ts-chip" style={{ marginRight: '6px' }}>
                  [{line.t}]
                </span>
                <strong>{line.speaker}:</strong> {line.text}
              </div>
            ))}
          </Parchi>
        </section>

        {/* Saved Deals History */}
        {deals.length > 0 && (
          <section className="no-print">
            <Parchi serial="HIST" tag={`सेव किए सौदे (${deals.length})`}>
              {deals.map(d => (
                <div key={d.id} className="transcript-line flex justify-between">
                  <span className="fw-800">{d.id} · {d.route_or_item}</span>
                  <span className="font-mono fw-800">₹{d.agreedRate.amount}/{d.agreedRate.per}</span>
                </div>
              ))}
            </Parchi>
          </section>
        )}
      </main>
    </div>
  )
}
