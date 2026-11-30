import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store'
import { FARMERS } from '../../data/farmers'
import { buildClusters, computeClusterPrice } from '../../logic/cluster'
import { Parchi } from '../../components/Parchi'
import { StampBadge } from '../../components/StampBadge'
import { TruckBorder } from '../../components/TruckBorder'
import { BigButton } from '../../components/BigButton'
import { IconCheck, IconPhone, IconTruck, IconBag } from '../../components/Icons'
import './ClustersScreen.css'

export function ClustersScreen() {
  const navigate = useNavigate()
  const { user, myClusterJoins, joinCluster, leaveCluster } = useStore()
  const [myQty, setMyQty] = useState(18)

  const clusters = useMemo(
    () => buildClusters(FARMERS, user.lat, user.lng),
    [user.lat, user.lng]
  )

  return (
    <div>
      <header className="clusters-header">
        <h1 className="font-display text-xl" style={{ color: 'var(--mustard-500)' }}>
          झुंड और सामूहिक खरीद · Clusters
        </h1>
        <p className="text-xs" style={{ color: 'var(--green-100)' }}>
          {user.village} के 10 किमी दायरे में समान फसल व समय वाले किसान
        </p>
      </header>

      <TruckBorder />

      <main className="clusters-body">
        {/* User quantity stepper */}
        <Parchi serial="0001" tag="आपका हिस्सा · Your Qty">
          <div className="flex justify-between items-center">
            <div>
              <div className="fw-800 text-base">आपकी मात्रा चुनें</div>
              <div className="text-xs text-soft">झुंड में जुड़ने पर यह जुड़ेगी</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ width: '48px', fontSize: '20px' }}
                onClick={() => setMyQty(q => Math.max(5, q - 5))}
                aria-label="मात्रा घटाएं"
              >
                −
              </button>
              <span className="font-mono fw-800 text-lg" style={{ minWidth: '48px', textAlign: 'center' }}>
                {myQty}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ width: '48px', fontSize: '20px' }}
                onClick={() => setMyQty(q => q + 5)}
                aria-label="मात्रा बढ़ाएं"
              >
                +
              </button>
            </div>
          </div>
        </Parchi>

        {clusters.map((cl, idx) => {
          const joined = myClusterJoins[cl.id]
          const totalQty = cl.combinedQty + (joined ? joined.qty : 0)
          const { unitPrice, activeTierLabel, nextTier } = computeClusterPrice(cl, totalQty)

          const maxTarget = cl.tiers[cl.tiers.length - 1]?.minQty ?? 100
          const progressPct = Math.min(100, Math.round((totalQty / maxTarget) * 100))

          const myUnits = cl.type === 'transport' ? 1 : (joined?.qty ?? myQty)
          const soloTotal = cl.soloUnitPrice * myUnits
          const pooledTotal = unitPrice * myUnits
          const savings = Math.max(0, soloTotal - pooledTotal)

          return (
            <Parchi
              key={cl.id}
              serial={String(501 + idx).padStart(4, '0')}
              tag={cl.windowLabel}
            >
              <div className="flex items-start gap-2 mb-2">
                {cl.type === 'transport' ? <IconTruck size={24} /> : <IconBag size={24} />}
                <div style={{ flex: 1 }}>
                  <h2 className="fw-800 text-base" style={{ color: 'var(--green-900)' }}>
                    {cl.titleHi}
                  </h2>
                  <div className="text-xs text-soft">{cl.titleEn}</div>
                </div>
              </div>

              {/* Member Jute Tags */}
              <div className="jute-initials-row">
                {cl.members.map(m => (
                  <span key={m.id} className="jute-tag">
                    <span className="jute-circle">{m.initials}</span>
                    <span>
                      {m.name.split(' ')[0]} ({m.qty})
                    </span>
                  </span>
                ))}
                {joined && (
                  <span
                    className="jute-tag"
                    style={{ background: 'var(--mustard-300)', borderWidth: '2px' }}
                  >
                    <span className="jute-circle">आप</span>
                    <span>आप ({joined.qty})</span>
                  </span>
                )}
              </div>

              {/* Ruled Ledger Progress Bar */}
              <div className="ledger-bar-wrap">
                <div className="flex justify-between text-xs fw-800 mb-1">
                  <span>
                    कुल · Total: <span className="font-mono">{totalQty}</span> {cl.unit}
                  </span>
                  <span>
                    {nextTier
                      ? `अगला स्तर (${nextTier.minQty}): ₹${nextTier.unitPrice.toLocaleString('en-IN')}`
                      : `अधिकतम छूट लागू · ${activeTierLabel}`}
                  </span>
                </div>
                <div className="ledger-bar">
                  <div className="ledger-bar-fill" style={{ width: `${progressPct}%` }} />
                  <div className="ledger-ticks" />
                </div>
              </div>

              {/* Individual vs Pooled Cost Table */}
              <table className="cost-table">
                <thead>
                  <tr>
                    <th>अकेले · Solo</th>
                    <th>झुंड · Pooled ({activeTierLabel})</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <span className="font-mono fw-800 strikethrough">
                        ₹{cl.soloUnitPrice.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td style={{ background: 'var(--green-100)' }}>
                      <span className="font-mono fw-800 text-lg" style={{ color: 'var(--green-900)' }}>
                        ₹{unitPrice.toLocaleString('en-IN')}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Per-farmer savings */}
              <div className="savings-callout">
                <div>
                  <div className="text-xs fw-800">आपका अनुमानित खर्च · Your Est.</div>
                  <div className="font-mono fw-800 text-lg">
                    ₹{pooledTotal.toLocaleString('en-IN')}{' '}
                    <span className="text-xs strikethrough">₹{soloTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <StampBadge
                  hi={`बचत ₹${savings.toLocaleString('en-IN')}`}
                  en="SAVINGS"
                  tone="green"
                  rotateDeg={-4}
                />
              </div>

              {/* Join / Leave + Start Group Call */}
              <div className="flex flex-col gap-2">
                <BigButton
                  variant={joined ? 'secondary' : 'primary'}
                  size="lg"
                  hi={joined ? 'जुड़ चुके हैं ✓ · Leave' : 'झुंड में जुड़ो'}
                  en={joined ? undefined : 'Join Cluster'}
                  icon={joined ? <IconCheck size={20} /> : undefined}
                  onClick={() => {
                    if ('vibrate' in navigator) navigator.vibrate(20)
                    if (joined) leaveCluster(cl.id)
                    else joinCluster(cl.id, myQty)
                  }}
                />
                <BigButton
                  variant="mustard"
                  size="md"
                  hi="बातचीत शुरू करो"
                  en="Start Group Call"
                  icon={<IconPhone size={18} />}
                  onClick={() => navigate('/deals')}
                />
              </div>
            </Parchi>
          )
        })}
      </main>
    </div>
  )
}
