import { useVoice } from './VoiceProvider'
import { useStore } from '../store'
import { IconMic } from '../components/Icons'
import './MicFab.css'

export function MicFab() {
  const { state, startListening } = useVoice()
  const openQuickPost = useStore(s => s.openQuickPost)

  const handlePress = () => {
    if ('vibrate' in navigator) navigator.vibrate(20)
    openQuickPost()
    startListening()
  }

  return (
    <div className="mic-fab-wrap">
      <button
        type="button"
        className={`mic-fab ${state === 'listening' ? 'listening' : ''}`}
        onClick={handlePress}
        aria-label="बोलो · Speak to Sabki Mandi"
      >
        <IconMic size={32} />
      </button>
      <span className="mic-fab-tag">बोलो · Speak</span>
    </div>
  )
}
