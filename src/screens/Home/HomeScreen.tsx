import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, type FeedTab } from '../../store'
import { MANDI_RATES, type MandiRate } from '../../data/mandiRates'
import { fetchAgmarknetRates } from '../../data/agmarknetApi'
import { FARMER_REPORTS } from '../../data/farmerReports'
import { TRANSPORTERS, INPUT_DEALERS } from '../../data/operators'
import { compareNetProfit } from '../../logic/profit'
import { Parchi } from '../../components/Parchi'
import { PriceTriplet } from '../../components/PriceTriplet'
import { StampBadge } from '../../components/StampBadge'
import { TruckBorder } from '../../components/TruckBorder'
import { Sparkline } from '../../components/Sparkline'
import { BigButton } from '../../components/BigButton'
import { IconPin, IconPhone, IconTruck, IconSeed, IconBag, IconCluster } from '../../components/Icons'
import './HomeScreen.css'

const VILLAGES = [
  { name: 'Raj Nagar', hi: 'राज नगर, जींद', lat: 29.32, lng: 76.31 },
  { name: 'Safidon', hi: 'सफीदों, जींद', lat: 29.40, lng: 76.67 },
  { name: 'Narwana', hi: 'नरवाना, जींद', lat: 29.60, lng: 76.11 },
  { name: 'Assandh', hi: 'असंध, करनाल', lat: 29.52, lng: 76.60 },
]

const TABS: { id: FeedTab; hi: string; en: string }[] = [
  { id: 'all', hi: 'सब', en: 'All' },
  { id: 'rates', hi: 'मंडी भाव', en: 'Mandi Rates' },
  { id: 'transport', hi: 'गाड़ी', en: 'Transport' },
  { id: 'seeds', hi: 'बीज', en: 'Seeds' },
  { id: 'fert', hi: 'खाद', en: 'Fertilizers' },
]

export function HomeScreen() {
  const navigate = useNavigate()
  const {
    user,
    setUser,
    feedTab,
    setFeedTab,
    userPosts,
    removeUserPost,
    verifiedReportIds,
    verifyReport,
  } = useStore()
  const [locOpen, setLocOpen] = useState(false)
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  const [rates, setRates] = useState<MandiRate[]>(MANDI_RATES)
  const [dataSource, setDataSource] = useState<'agmarknet' | 'sample'>('sample')

  useEffect(() => {
    const on = () => setIsOffline(false)
    const off = () => setIsOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchAgmarknetRates({ state: 'Haryana', limit: 30 }).then(res => {
      if (!active) return
      setRates(res.rates)
      setDataSource(res.source)
    })
    return () => {
      active = false
    }
  }, [])

  const profitRows = compareNetProfit(rates, user.primaryCrop || 'wheat', 18)
  const todayStr = new Date().toLocaleDateString('hi-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  })

  const showRates = feedTab === 'all' || feedTab === 'rates'
  const showTransport = feedTab === 'all' || feedTab === 'transport'
  const showSeeds = feedTab === 'all' || feedTab === 'seeds'
  const showFert = feedTab === 'all' || feedTab === 'fert'

  return (
    <div>
      <header className="home-header">
        <div className="home-brand-row">
          <div>
            <h1 className="home-title">सबकी मंडी</h1>
            <span className="home-subtitle">Sabki Mandi · {todayStr}</span>
          </div>
          <button
            type="button"
            className="loc-chip"
            onClick={() => setLocOpen(v => !v)}
            aria-expanded={locOpen}
          >
            <IconPin size={18} />
            <span>{user.village} · बदलें</span>
          </button>
        </div>
      </header>

      {locOpen && (
        <div className="loc-picker" role="region" aria-label="गाँव चुनें · Select village">
          {VILLAGES.map(v => (
            <button
              key={v.name}
              type="button"
              className={`loc-opt ${user.village === v.name ? 'active' : ''}`}
              onClick={() => {
                setUser({ village: v.name, lat: v.lat, lng: v.lng })
                setLocOpen(false)
              }}
            >
              {v.hi}
            </button>
          ))}
        </div>
      )}

      {isOffline && (
        <div className="offline-banner">
          नेटवर्क नहीं है — पुराना डेटा दिख रहा है · Offline cached mode
        </div>
      )}

      <TruckBorder />

      <div className="filter-bar" role="tablist" aria-label="Feed filters">
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={feedTab === tab.id}
            className={`filter-tab ${feedTab === tab.id ? 'active' : ''}`}
            onClick={() => setFeedTab(tab.id)}
          >
            <span>{tab.hi}</span>
            <span style={{ fontSize: '12px', opacity: 0.8 }}>{tab.en}</span>
          </button>
        ))}
      </div>

      <main className="home-feed">
        {/* User Voice Posts */}
        {userPosts.length > 0 && feedTab === 'all' && (
          <section className="flex flex-col gap-3">
            <div className="section-heading">
              <h2>आपकी पर्ची · Your Posts</h2>
              <span>{userPosts.length}</span>
            </div>
            {userPosts.map((post, idx) => (
              <Parchi
                key={post.id}
                serial={String(900 + idx).padStart(4, '0')}
                tag={post.parsed.intent.value === 'search' ? 'भाव खोज · Search' : 'बेचना / माँग · Post'}
                tape={post.isNew}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="fw-800 text-lg">
                      {post.parsed.cropDisplay?.value ?? 'फसल / सामान'}
                    </div>
                    <div className="text-sm text-soft">
                      {post.parsed.quantity?.value ?? '—'} {post.parsed.unit?.value ?? ''} ·{' '}
                      {post.parsed.mandi?.value ?? user.village} ·{' '}
                      {post.parsed.dateDisplay?.value ?? 'आज'}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StampBadge hi="डाल दिया" en="POSTED" tone="green" rotateDeg={-4} />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ height: '34px', fontSize: '12px' }}
                      onClick={() => removeUserPost(post.id)}
                    >
                      हटाएं · Delete
                    </button>
                  </div>
                </div>
              </Parchi>
            ))}
          </section>
        )}

        {/* Hero Net-Profit Comparison Slip */}
        {showRates && profitRows.length > 0 && (
          <section>
            <Parchi serial="0427" tag="18 क्विंटल गेहूं · Net Profit" hero>
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h2 className="font-display text-lg" style={{ color: 'var(--green-900)' }}>
                    आज कहाँ बेचना सबसे फ़ायदेमंद?
                  </h2>
                  <p className="text-xs text-soft">
                    गाड़ी भाड़ा, आढ़त (1.5%) और लदाई (₹12/qtl) काटकर शुद्ध मुनाफ़ा
                  </p>
                </div>
              </div>

              <div className="profit-strip">
                {profitRows.map(row => (
                  <div key={row.mandi} className={`profit-row ${row.isWinner ? 'winner' : ''}`}>
                    <div>
                      <div className="fw-800 text-sm">
                        {row.mandi} <span className="text-xs text-soft">({row.distanceKm} km)</span>
                      </div>
                      <div className="text-xs text-soft">
                        भाव ₹{row.modalPrice} · भाड़ा ₹{row.transportCost.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="font-mono fw-800 text-lg" style={{ color: 'var(--green-900)' }}>
                        ₹{row.netProfit.toLocaleString('en-IN')}
                      </div>
                      {row.isWinner && (
                        <span
                          style={{
                            display: 'inline-block',
                            background: 'var(--green-900)',
                            color: 'var(--mustard-300)',
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '1px 6px',
                            borderRadius: '2px',
                          }}
                        >
                          सबसे ज़्यादा मुनाफ़ा
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Parchi>
          </section>
        )}

        {/* Mandi Rates */}
        {showRates && (
          <section className="flex flex-col gap-3">
            <div className="section-heading">
              <h2>मंडी भाव · Mandi Rates</h2>
              <span>{dataSource === 'agmarknet' ? 'लाइव भाव · Live' : 'आज के भाव · Daily'}</span>
            </div>
            {rates.map((rate, i) => (
              <Parchi
                key={rate.id}
                serial={String(101 + i).padStart(4, '0')}
                tag={`${rate.distanceKm} किमी दूर · ${rate.distanceKm} km`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="fw-800 text-base">
                      {rate.cropHi} · {rate.cropEn}
                    </div>
                    <div className="text-sm text-soft">{rate.mandi}</div>
                  </div>
                  <Sparkline points={rate.sparkline} trend={rate.trend} trendPct={rate.trendPct} />
                </div>

                <PriceTriplet min={rate.min} modal={rate.modal} max={rate.max} />

                <div className="flex justify-between items-center mt-2 text-xs text-soft">
                  <span>
                    {rate.arrivalsQtl > 0
                      ? `आवक · Arrivals: ${rate.arrivalsQtl.toLocaleString('en-IN')} qtl`
                      : `तारीख · Date: ${rate.updatedAt}`}
                  </span>
                  <span>{dataSource === 'agmarknet' ? 'Agmarknet · data.gov.in' : 'नमूना डेटा · Sample'}</span>
                </div>
              </Parchi>
            ))}
          </section>
        )}

        {/* Peer-Verified Farmer Reports */}
        {showRates && (
          <section className="flex flex-col gap-3">
            <TruckBorder />
            <div className="section-heading">
              <h2>आज इन्होंने बेचा · Peer Reports</h2>
              <span>आस-पास के किसान</span>
            </div>
            {FARMER_REPORTS.map((rep, i) => {
              const userVerified = verifiedReportIds.includes(rep.id)
              const totalVerified = rep.verifiedBy + (userVerified ? 1 : 0)
              return (
                <Parchi
                  key={rep.id}
                  serial={String(201 + i).padStart(4, '0')}
                  tag={rep.distanceKm === 0 ? 'आपका गाँव' : `${rep.distanceKm} किमी दूर`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="fw-800 text-base">{rep.name}</div>
                      <div className="text-xs text-soft">
                        {rep.village} · {rep.timeAgo}
                      </div>
                    </div>
                    {totalVerified >= 5 && (
                      <StampBadge
                        hi="सत्यापित"
                        en={`VERIFIED ${totalVerified}`}
                        tone="blue"
                        rotateDeg={i % 2 === 0 ? -5 : 4}
                      />
                    )}
                  </div>

                  <div
                    className="flex justify-between items-center mt-2"
                    style={{
                      background: 'var(--green-100)',
                      border: '1.5px solid var(--green-900)',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius)',
                    }}
                  >
                    <div>
                      <div className="text-sm fw-800">
                        {rep.cropHi} · {rep.quantity} क्विंटल
                      </div>
                      <div className="text-xs text-soft">{rep.mandi} मंडी में बेचा</div>
                    </div>
                    <div className="font-mono fw-800 text-xl" style={{ color: 'var(--green-900)' }}>
                      ₹{rep.soldPrice.toLocaleString('en-IN')}/qtl
                    </div>
                  </div>

                  <div className="flex justify-between items-center gap-2 mt-2">
                    <div className="flex items-center gap-2 text-xs text-soft">
                      <div className="peer-dots" aria-hidden="true">
                        {Array.from({ length: Math.min(totalVerified, 5) }).map((_, d) => (
                          <span key={d} className="peer-dot" />
                        ))}
                      </div>
                      <span>{totalVerified} किसानों ने सत्यापित किया</span>
                    </div>
                    <button
                      type="button"
                      className={`btn ${userVerified ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                      style={{ height: '38px', fontSize: '12px' }}
                      onClick={() => verifyReport(rep.id)}
                      disabled={userVerified}
                    >
                      {userVerified ? 'सत्यापित ✓' : '+1 सत्यापित करें'}
                    </button>
                  </div>
                </Parchi>
              )
            })}
          </section>
        )}

        {/* Transport Operators */}
        {showTransport && (
          <section className="flex flex-col gap-3">
            <TruckBorder />
            <div className="section-heading">
              <h2>गाड़ी / ट्रांसपोर्ट · Transport</h2>
              <span>{TRANSPORTERS.length} उपलब्ध</span>
            </div>
            {TRANSPORTERS.map((op, i) => (
              <Parchi
                key={op.id}
                serial={String(301 + i).padStart(4, '0')}
                tag={`${op.availableVehicles} गाड़ी उपलब्ध`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <IconTruck size={24} />
                  <div>
                    <div className="fw-800 text-base">{op.name}</div>
                    <div className="text-xs text-soft">
                      {op.vehicleLabel} · {op.baseArea} · ★ {op.rating}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-3">
                  <div>
                    <div className="text-xs text-soft">अकेले दर · Solo</div>
                    <div className="font-mono fw-800 text-lg">
                      ₹{(op.rateToKarnal ?? op.rateToAzadpur ?? 2400).toLocaleString('en-IN')}/trip
                    </div>
                  </div>
                  {op.pooledRate && (
                    <div style={{ textAlign: 'right' }}>
                      <div className="text-xs fw-800 text-green">
                        झुंड दर ({op.pooledThreshold}+ गाड़ी)
                      </div>
                      <div className="font-mono fw-800 text-xl text-green">
                        ₹{op.pooledRate.toLocaleString('en-IN')}/trip
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <a
                    href={`tel:${op.phone}`}
                    className="btn btn-secondary"
                    style={{ flex: 1 }}
                  >
                    <IconPhone size={18} />
                    <span>कॉल करो · Call</span>
                  </a>
                  <BigButton
                    variant="primary"
                    size="md"
                    block={false}
                    style={{ flex: 1 }}
                    hi="झुंड में जुड़ो"
                    icon={<IconCluster size={18} />}
                    onClick={() => navigate('/clusters')}
                  />
                </div>
              </Parchi>
            ))}
          </section>
        )}

        {/* Seeds & Fertilizers Dealers */}
        {(showSeeds || showFert) && (
          <section className="flex flex-col gap-3">
            <TruckBorder />
            <div className="section-heading">
              <h2>बीज और खाद · Seeds &amp; Fertilizer</h2>
              <span>थोक छूट उपलब्ध</span>
            </div>
            {INPUT_DEALERS.filter(d => {
              if (feedTab === 'seeds') return d.products.some(p => p.key.includes('seed'))
              if (feedTab === 'fert') return d.products.some(p => !p.key.includes('seed'))
              return true
            }).map((dealer, i) => {
              const p = dealer.products[0]
              const isSeed = p.key.includes('seed')
              return (
                <Parchi
                  key={dealer.id}
                  serial={String(401 + i).padStart(4, '0')}
                  tag={`${dealer.distanceKm} किमी · ${dealer.isOpen ? 'खुला' : 'बंद'}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {isSeed ? <IconSeed size={24} /> : <IconBag size={24} />}
                    <div>
                      <div className="fw-800 text-base">{dealer.name}</div>
                      <div className="text-xs text-soft">
                        {dealer.location} · ★ {dealer.rating}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'var(--jute-100)',
                      border: '1.5px solid var(--green-900)',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius)',
                      marginBottom: '10px',
                    }}
                  >
                    <div className="fw-800 text-sm">
                      {p.nameHi} · {p.nameEn}
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-xs text-soft">
                        खुदरा: <span className="strikethrough">₹{p.retailPrice}</span>
                      </span>
                      <span className="font-mono fw-800 text-base text-green">
                        थोक: ₹{p.bulkTiers[0].price}/बोरी ({p.bulkTiers[0].minQty}+)
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={`tel:${dealer.phone}`}
                      className="btn btn-secondary"
                      style={{ flex: 1 }}
                    >
                      <IconPhone size={18} />
                      <span>कॉल करो · Call</span>
                    </a>
                    <BigButton
                      variant="mustard"
                      size="md"
                      block={false}
                      style={{ flex: 1 }}
                      hi="झुंड में जुड़ो"
                      icon={<IconCluster size={18} />}
                      onClick={() => navigate('/clusters')}
                    />
                  </div>
                </Parchi>
              )
            })}
          </section>
        )}

        <footer className="sample-footer">
          {dataSource === 'agmarknet'
            ? 'लाइव मंडी भाव · data.gov.in'
            : 'नमूना डेटा · Sample Data (illustrative only)'}
        </footer>
      </main>
    </div>
  )
}
