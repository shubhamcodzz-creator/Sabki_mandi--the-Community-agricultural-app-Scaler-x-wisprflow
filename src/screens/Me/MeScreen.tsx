import { useStore } from '../../store'
import { Parchi } from '../../components/Parchi'
import { StampBadge } from '../../components/StampBadge'
import { TruckBorder } from '../../components/TruckBorder'
import { IconUser } from '../../components/Icons'

const CROPS = [
  { key: 'wheat', hi: 'गेहूं · Wheat' },
  { key: 'tomato', hi: 'टमाटर · Tomato' },
  { key: 'onion', hi: 'प्याज · Onion' },
]

export function MeScreen() {
  const { user, setUser, deals, myClusterJoins, userPosts } = useStore()

  return (
    <div>
      <header
        style={{
          background: 'var(--green-900)',
          color: 'var(--paper)',
          padding: 'calc(var(--safe-top) + 14px) var(--sp-4) var(--sp-3)',
          borderBottom: 'var(--border)',
        }}
      >
        <div className="flex items-center gap-3">
          <IconUser size={28} />
          <div>
            <h1 className="font-display text-xl" style={{ color: 'var(--mustard-500)' }}>
              {user.name}
            </h1>
            <div className="text-xs" style={{ color: 'var(--green-100)' }}>
              {user.village}, जींद · बिना लॉगिन मोड
            </div>
          </div>
        </div>
      </header>

      <TruckBorder />

      <main
        style={{
          padding: 'var(--sp-3) var(--sp-4)',
          paddingBottom: 'calc(var(--safe-bottom) + 120px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)',
        }}
      >
        <Parchi serial="PROF" tag="किसान कार्ड · Farmer Card">
          <div className="flex justify-between items-center mb-2">
            <div>
              <div className="fw-800 text-base">आपकी मुख्य फसल चुनें</div>
              <div className="text-xs text-soft">घर स्क्रीन पर मुनाफ़ा इसी से दिखेगा</div>
            </div>
            <StampBadge hi="सक्रिय" en="ACTIVE" tone="green" rotateDeg={-4} />
          </div>

          <div className="flex flex-col gap-2 mt-2">
            {CROPS.map(c => (
              <button
                key={c.key}
                type="button"
                className={`btn ${user.primaryCrop === c.key ? 'btn-primary' : 'btn-secondary'} btn-block`}
                onClick={() => setUser({ primaryCrop: c.key })}
              >
                {c.hi}
              </button>
            ))}
          </div>
        </Parchi>

        <Parchi serial="STAT" tag="आपका हिसाब · Activity">
          <div className="flex justify-between py-2" style={{ padding: '6px 0', borderBottom: '1px solid var(--paper-edge)' }}>
            <span>बोलकर डाली गई पर्ची · Voice Posts</span>
            <strong className="font-mono">{userPosts.length}</strong>
          </div>
          <div className="flex justify-between py-2" style={{ padding: '6px 0', borderBottom: '1px solid var(--paper-edge)' }}>
            <span>जुड़े हुए झुंड · Joined Clusters</span>
            <strong className="font-mono">{Object.keys(myClusterJoins).length}</strong>
          </div>
          <div className="flex justify-between py-2" style={{ padding: '6px 0' }}>
            <span>सेव की गई रसीदें · Saved Deals</span>
            <strong className="font-mono">{deals.length}</strong>
          </div>
        </Parchi>
      </main>
    </div>
  )
}
