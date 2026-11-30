import { Parchi } from '../../components/Parchi'
import { PriceTriplet } from '../../components/PriceTriplet'
import { StampBadge } from '../../components/StampBadge'
import { TruckBorder } from '../../components/TruckBorder'
import { BigButton } from '../../components/BigButton'
import { Sparkline } from '../../components/Sparkline'
import { IconMic, IconTruck, IconSeed, IconBag, IconRupee, IconPin, IconPhone, IconCheck, IconShare } from '../../components/Icons'

export function KitScreen() {
  return (
    <div style={{ padding: '16px', paddingBottom: '120px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h1 className="font-display text-xl">डिज़ाइन किट · Design Kit (/kit)</h1>
      <TruckBorder />

      <Parchi serial="0427" tag="नमूना पर्ची" tape>
        <div className="flex justify-between items-center">
          <div>
            <div className="fw-800 text-lg">गेहूं · Wheat</div>
            <div className="text-sm text-soft">Jind Anaj Mandi · 8 km</div>
          </div>
          <Sparkline points={[2300, 2340, 2380, 2410, 2460]} trend="up" trendPct={2.1} />
        </div>
        <PriceTriplet min={2380} modal={2460} max={2540} />
      </Parchi>

      <div className="flex gap-3 items-center">
        <StampBadge hi="सत्यापित" en="VERIFIED" tone="blue" rotateDeg={-6} />
        <StampBadge hi="बचत ₹600" en="SAVINGS" tone="green" rotateDeg={3} />
        <StampBadge hi="बाकी: राजेश" en="PENDING" tone="chilli" rotateDeg={-3} />
      </div>

      <Parchi serial="ICON" tag="SVG Icon Set">
        <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
          <IconMic /> <IconTruck /> <IconSeed /> <IconBag /> <IconRupee />
          <IconPin /> <IconPhone /> <IconCheck /> <IconShare />
        </div>
      </Parchi>

      <div className="flex flex-col gap-2">
        <BigButton variant="primary" hi="ठीक है, डाल दो" en="Publish" icon={<IconCheck size={20} />} />
        <BigButton variant="mustard" hi="बोलो" en="Speak" icon={<IconMic size={20} />} />
        <BigButton variant="secondary" hi="कॉल करो" en="Call" icon={<IconPhone size={20} />} />
      </div>
    </div>
  )
}
